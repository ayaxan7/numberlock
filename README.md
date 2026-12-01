# NumberLock

NumberLock is a voice-first invoice prototype for Indian shopkeepers. It demonstrates the capture → confidence check → read-back confirmation loop without requiring API keys.

## Run locally

```bash
docker compose up
```

Open http://localhost:3000. The hosted prototype uses the same static `index.html`.

## Product notes

- Supports a sample Hinglish voice flow and surfaces a low-confidence price.
- Uses deterministic demo behavior so reviewers can start it without secrets.
- Full version would connect speech-to-text, entity extraction and WhatsApp sharing behind explicit confirmation.
