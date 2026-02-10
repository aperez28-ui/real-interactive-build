import json
import os
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import yaml
from dotenv import load_dotenv


@dataclass
class Config:
    raw: dict


def load_config(config_path: str) -> Config:
    load_dotenv()
    with open(config_path, "r", encoding="utf-8") as f:
        raw = yaml.safe_load(f)
    return Config(raw=raw)


def get_timezone(cfg: Config) -> ZoneInfo:
    tz_name = cfg.raw["project"]["timezone"]
    return ZoneInfo(tz_name)


def now_local(cfg: Config) -> datetime:
    return datetime.now(tz=get_timezone(cfg))


def ensure_dir(path: str) -> None:
    Path(path).mkdir(parents=True, exist_ok=True)


def read_key_from_file(path: str) -> str:
    p = Path(path)
    if not p.exists():
        return ""
    return p.read_text(encoding="utf-8").strip()


def get_elevenlabs_key(cfg: Config) -> str:
    key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    if key:
        return key
    return read_key_from_file(cfg.raw["paths"]["elevenlabs_key_file"])


def get_openai_key(cfg: Config) -> str:
    env_name = cfg.raw.get("openai", {}).get("api_key_env", "OPENAI_API_KEY")
    return os.getenv(env_name, "").strip()


def write_json(path: str, data: dict) -> None:
    Path(path).write_text(json.dumps(data, indent=2), encoding="utf-8")


def read_json(path: str) -> dict:
    p = Path(path)
    if not p.exists():
        return {}
    return json.loads(p.read_text(encoding="utf-8"))
