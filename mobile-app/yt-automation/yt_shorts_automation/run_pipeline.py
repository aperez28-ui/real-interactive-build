import argparse
from datetime import datetime, timedelta
from pathlib import Path

from app.generate_script import generate_script
from app.make_video import make_video
from app.tts_elevenlabs import synthesize
from app.web_images import download_images
from app.youtube_upload import upload_video
from app.utils import Config, ensure_dir, load_config, now_local, read_json, write_json

CONFIG_PATH = "/Users/aperez28/Downloads/Interactive-system-build/real-interactive-build/mobile-app/yt-automation/yt_shorts_automation/config.yaml"


def _next_slot(cfg: Config, now: datetime) -> datetime:
    times = cfg.raw["project"]["upload_times"]
    candidates = []
    for t in times:
        hour, minute = map(int, t.split(":"))
        cand = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
        if cand < now + timedelta(minutes=2):
            cand = cand + timedelta(days=1)
        candidates.append(cand)
    return min(candidates)


def _load_used_topics(cfg: Config) -> set:
    used_path = Path(cfg.raw["paths"]["output_dir"]) / "used_topics.json"
    data = read_json(str(used_path))
    return set(data.get("topics", []))


def _save_used_topics(cfg: Config, topics: set) -> None:
    used_path = Path(cfg.raw["paths"]["output_dir"]) / "used_topics.json"
    write_json(str(used_path), {"topics": sorted(list(topics))})


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--one", action="store_true", help="Generate and upload a single short for the next slot")
    parser.add_argument("--no-upload", action="store_true", help="Generate only, do not upload")
    parser.add_argument("--at", type=str, help="Schedule at specific ISO datetime (local timezone)")
    args = parser.parse_args()

    cfg = load_config(CONFIG_PATH)
    ensure_dir(cfg.raw["paths"]["output_dir"])

    now = now_local(cfg)
    if args.at:
        publish_at = datetime.fromisoformat(args.at).replace(tzinfo=now.tzinfo)
    else:
        publish_at = _next_slot(cfg, now)

    used_topics = _load_used_topics(cfg)
    hook, script, topic = generate_script(cfg, used_topics)
    used_topics.add(topic)
    _save_used_topics(cfg, used_topics)

    safe_hook = hook.replace("/", "-").replace(" ", "_")
    base = f"{publish_at.strftime('%Y%m%d_%H%M')}_{safe_hook}"

    out_dir = Path(cfg.raw["paths"]["output_dir"]) / publish_at.strftime("%Y-%m-%d") / base
    ensure_dir(str(out_dir))

    audio_path = str(out_dir / f"{base}.mp3")
    video_path = str(out_dir / f"{base}.mp4")

    synthesize(cfg, script, audio_path)

    images_dir = str(out_dir / "images")
    image_paths = download_images(topic, images_dir, cfg.raw["visuals"]["images_per_video"])

    make_video(cfg, hook, script, audio_path, video_path, image_paths=image_paths)

    title = cfg.raw["project"]["title_template"].format(hook=hook)
    description = cfg.raw["project"]["description_template"]
    tags = cfg.raw["project"]["tags"]

    if not args.no_upload:
        upload_video(cfg, video_path, title, description, tags, publish_at)

    print(video_path)


if __name__ == "__main__":
    main()
