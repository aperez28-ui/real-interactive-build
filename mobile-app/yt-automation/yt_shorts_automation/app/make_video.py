import math
import subprocess
from pathlib import Path
from typing import List

from app.utils import Config, ensure_dir


def _run(cmd: List[str]) -> None:
    subprocess.run(cmd, check=True)


def get_audio_duration(audio_path: str) -> float:
    cmd = [
        "/opt/homebrew/bin/ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        audio_path,
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(result.stdout.strip())


def _format_ts(seconds: float) -> str:
    ms = int(seconds * 1000)
    h = ms // 3600000
    ms -= h * 3600000
    m = ms // 60000
    ms -= m * 60000
    s = ms // 1000
    ms -= s * 1000
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def _chunk_words(text: str, max_words: int) -> List[str]:
    words = text.split()
    chunks = []
    for i in range(0, len(words), max_words):
        chunks.append(" ".join(words[i : i + max_words]))
    return chunks


def write_srt(script: str, duration: float, max_lines: int, out_path: str) -> None:
    words = script.split()
    cue_count = 3 if len(words) < 80 else 4
    words_per_cue = max(8, math.ceil(len(words) / cue_count))
    cues = _chunk_words(script, words_per_cue)

    lines = []
    t0 = 0.0
    for i, cue in enumerate(cues, start=1):
        t1 = (duration / len(cues)) * i
        lines.append(str(i))
        lines.append(f"{_format_ts(t0)} --> {_format_ts(t1)}")
        words_in_cue = cue.split()
        if max_lines > 1 and len(words_in_cue) > 7:
            mid = len(words_in_cue) // 2
            cue = " ".join(words_in_cue[:mid]) + "\n" + " ".join(words_in_cue[mid:])
        lines.append(cue)
        lines.append("")
        t0 = t1

    Path(out_path).write_text("\n".join(lines), encoding="utf-8")


def make_video(cfg: Config, hook: str, script: str, audio_path: str, out_path: str, image_paths: List[str]) -> None:
    visuals = cfg.raw["visuals"]
    captions = cfg.raw["captions"]
    ensure_dir(cfg.raw["paths"]["output_dir"])

    duration = get_audio_duration(audio_path)
    srt_path = str(Path(out_path).with_suffix(".srt"))
    captions_enabled = captions.get("enabled", False)
    if captions_enabled:
        write_srt(script, duration, captions.get("max_lines", 3), srt_path)

    images_per_video = visuals.get("images_per_video", len(image_paths))
    image_paths = image_paths[:images_per_video]
    if not image_paths:
        raise RuntimeError("No images available for video")

    per_image = duration / len(image_paths)
    inputs = []
    filters = []
    for idx, img in enumerate(image_paths):
        inputs += ["-loop", "1", "-t", f"{per_image:.2f}", "-i", img]
        filters.append(
            f"[{idx}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[v{idx}]"
        )

    concat_inputs = "".join([f"[v{i}]" for i in range(len(image_paths))])
    filters.append(f"{concat_inputs}concat=n={len(image_paths)}:v=1:a=0[v]")

    map_v = "[v]"
    if captions_enabled:
        # Only burn captions if ffmpeg has the subtitles filter
        try:
            check = subprocess.run(
                ["/opt/homebrew/bin/ffmpeg", "-filters"],
                capture_output=True,
                text=True,
                check=True,
            )
            has_subtitles = "subtitles" in check.stdout
        except Exception:
            has_subtitles = False

        if has_subtitles:
            filters.append(
                f"[v]subtitles='{srt_path}':force_style='FontName=Arial,FontSize=42,PrimaryColour=&HFFFFFF&,OutlineColour=&H000000&,Outline=2,Alignment=2,MarginV=140'[vout]"
            )
            map_v = "[vout]"

    filter_complex = ";".join(filters)

    cmd = [
        "/opt/homebrew/bin/ffmpeg",
        "-y",
        *inputs,
        "-i",
        audio_path,
        "-filter_complex",
        filter_complex,
        "-map",
        map_v,
        "-map",
        f"{len(image_paths)}:a",
        "-r",
        "30",
        "-shortest",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        out_path,
    ]
    _run(cmd)
