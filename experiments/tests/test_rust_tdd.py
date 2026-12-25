"""The Rust recorder reads failure reasons from libtest's text output."""
from conftest import load_script

rust = load_script("rust_tdd")

OUTPUT = """\
running 2 tests
test tests::adds ... FAILED
test tests::works ... ok

failures:

---- tests::adds stdout ----

thread 'tests::adds' (4711) panicked at src/lib.rs:12:9:
assertion `left == right` failed
  left: 5
 right: 115
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace


failures:
    tests::adds

test result: FAILED. 1 passed; 1 failed; 0 ignored; finished in 0.00s
"""


def test_a_failure_message_holds_the_compared_values_and_no_source_position():
    assert rust.failure_messages(OUTPUT.splitlines()) == {
        "tests::adds": "assertion `left == right` failed\nleft: 5\nright: 115"}
