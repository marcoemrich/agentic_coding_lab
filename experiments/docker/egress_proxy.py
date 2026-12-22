#!/usr/bin/env python3
"""TLS pass-through proxy: the only way out of a worker's network.

Usage (inside the proxy container): egress_proxy.py HOST [HOST ...]

Workers sit on an internal Docker network without a gateway. The coordinator
maps every allowed host name to this proxy's address, so clients need no proxy
support. The proxy reads the server name from the TLS ClientHello, connects to
that host on port 443 if it is on the list, and copies bytes both ways. It
terminates no TLS and sees no plaintext. Anything else is closed.
"""
import asyncio
import sys

HELLO_LIMIT = 64 * 1024
HELLO_TIMEOUT = 15
TLS_HANDSHAKE = 22
HANDSHAKE_HEADER = 4


def server_name(hello: bytes) -> str | None:
    """SNI host of a ClientHello handshake message, or None."""
    try:
        if hello[0] != 1:
            return None
        i = 4 + 2 + 32                                          # header, version, random
        i += 1 + hello[i]                                       # session id
        i += 2 + int.from_bytes(hello[i:i + 2], "big")          # cipher suites
        i += 1 + hello[i]                                       # compression
        end = i + 2 + int.from_bytes(hello[i:i + 2], "big")
        i += 2
        while i + 4 <= end:
            kind = int.from_bytes(hello[i:i + 2], "big")
            size = int.from_bytes(hello[i + 2:i + 4], "big")
            i += 4
            if kind == 0 and hello[i + 2] == 0:
                n = int.from_bytes(hello[i + 3:i + 5], "big")
                return hello[i + 5:i + 5 + n].decode("ascii").lower()
            i += size
    except (IndexError, UnicodeDecodeError):
        pass
    return None


async def read_hello(reader) -> tuple[bytes, bytes]:
    """(raw bytes read, reassembled handshake message). A hello may span records."""
    raw, message = b"", b""
    while len(raw) < HELLO_LIMIT:
        header = await reader.readexactly(5)
        if header[0] != TLS_HANDSHAKE:
            return raw + header, b""
        body = await reader.readexactly(int.from_bytes(header[3:5], "big"))
        raw += header + body
        message += body
        if len(message) >= HANDSHAKE_HEADER and len(message) >= HANDSHAKE_HEADER + int.from_bytes(message[1:4], "big"):
            return raw, message
    return raw, b""


async def pump(reader, writer):
    try:
        while data := await reader.read(65536):
            writer.write(data)
            await writer.drain()
        if writer.can_write_eof():
            writer.write_eof()
    except (ConnectionError, OSError):
        writer.close()


async def handle(reader, writer, allowed):
    try:
        raw, hello = await asyncio.wait_for(read_hello(reader), HELLO_TIMEOUT)
        host = server_name(hello)
        if host not in allowed:
            print(f"denied {host}", flush=True)
            return
        up_reader, up_writer = await asyncio.open_connection(host, 443)
        try:
            up_writer.write(raw)
            await asyncio.gather(pump(reader, up_writer), pump(up_reader, writer))
        finally:
            up_writer.close()
    except (OSError, asyncio.IncompleteReadError, asyncio.TimeoutError) as exc:
        print(f"connection failed: {exc!r}", flush=True)
    finally:
        writer.close()


async def main(hosts):
    allowed = {h.lower() for h in hosts}
    server = await asyncio.start_server(lambda r, w: handle(r, w, allowed), "0.0.0.0", 443)
    print("ready", flush=True)
    async with server:
        await server.serve_forever()


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))
