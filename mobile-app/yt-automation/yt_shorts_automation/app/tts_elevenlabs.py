from pathlib import Path

import requests

from app.utils import Config, get_elevenlabs_key


def synthesize(cfg: Config, text: str, out_path: str) -> None:
    api_key = get_elevenlabs_key(cfg)
    if not api_key:
        raise RuntimeError("Missing ElevenLabs API key. Set ELEVENLABS_API_KEY or update paths.elevenlabs_key_file.")

    voice = cfg.raw["voice"]
    voice_id = voice["voice_id"]
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"

    payload = {
        "text": text,
        "model_id": voice.get("model_id", "eleven_multilingual_v2"),
        "voice_settings": {
            "stability": voice.get("stability", 0.35),
            "similarity_boost": voice.get("similarity_boost", 0.75),
            "style": voice.get("style", 0.2),
            "use_speaker_boost": voice.get("use_speaker_boost", True),
        },
    }

    headers = {
        "xi-api-key": api_key,
        "accept": "audio/mpeg",
        "content-type": "application/json",
    }

    resp = requests.post(url, json=payload, headers=headers, timeout=60)
    resp.raise_for_status()
    Path(out_path).write_bytes(resp.content)
