# OpenCode login for the OpenAI subscription

`auth.json` here (gitignored) holds OpenCode's own ChatGPT OAuth login.
`run-batch.sh` links it into the container's OpenCode data directory, so token
refreshes persist.

Create or renew it from `experiments/docker/`:

```bash
docker run --rm -it --entrypoint sh -v "$PWD/opencode-auth:/auth" docker-batch:latest -c \
  'opencode auth login -p openai -m "ChatGPT Pro/Plus (headless)" && cp ~/.local/share/opencode/auth.json /auth/auth.json'
```

Do not copy pi's `openai-codex` token over. Refresh tokens rotate, so two
harnesses sharing one would log each other out.
