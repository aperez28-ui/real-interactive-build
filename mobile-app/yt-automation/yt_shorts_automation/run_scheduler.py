import time
from datetime import datetime, timedelta

from run_pipeline import main as run_once
from app.utils import load_config, now_local

CONFIG_PATH = "/Users/aperez28/Downloads/Interactive-system-build/real-interactive-build/mobile-app/yt-automation/yt_shorts_automation/config.yaml"


def _should_run(now: datetime, times: list[str]) -> bool:
    for t in times:
        hour, minute = map(int, t.split(":"))
        if now.hour == hour and now.minute == minute:
            return True
    return False


def main():
    cfg = load_config(CONFIG_PATH)
    times = cfg.raw["project"]["upload_times"]

    last_run_minute = None
    while True:
        now = now_local(cfg)
        key = now.strftime("%Y-%m-%d %H:%M")
        if _should_run(now, times) and key != last_run_minute:
            run_once()
            last_run_minute = key
        time.sleep(30)


if __name__ == "__main__":
    main()
