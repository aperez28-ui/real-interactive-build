# YouTube Shorts Automation (US History Facts)

Creates AI-generated Shorts (30s) with ElevenLabs voice and web-sourced images. Optional YouTube upload scheduling at 7am/7pm America/Phoenix.

## Quick start
1. Install deps:
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```
2. Set keys:
- Put your OpenAI API key in `OPENAI_API_KEY` (env var)
- Put your ElevenLabs key in `ELEVENLABS_API_KEY` (env var) or in `paths.elevenlabs_key_file`
3. Run one video (no upload):
```bash
python run_pipeline.py --one --no-upload
```
4. Run scheduler (keeps checking times):
```bash
python run_scheduler.py
```

## Notes
- Uploads are scheduled to `07:00` and `19:00` in `America/Phoenix`.
- Captions are disabled by default (toggle in `config.yaml`).
- The YouTube OAuth flow will open a browser the first time.
