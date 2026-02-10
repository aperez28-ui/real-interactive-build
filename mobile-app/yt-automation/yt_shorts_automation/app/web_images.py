import os
import random
from pathlib import Path
from typing import List

import requests

from app.utils import ensure_dir


COMMONS_API = "https://commons.wikimedia.org/w/api.php"
USER_AGENT = "yt-shorts-automation/1.0 (contact: local)"


def _search_commons(query: str, limit: int) -> List[str]:
    params = {
        "action": "query",
        "format": "json",
        "list": "search",
        "srsearch": query,
        "srnamespace": 6,
        "srlimit": limit,
    }
    resp = requests.get(COMMONS_API, params=params, timeout=30, headers={"User-Agent": USER_AGENT})
    resp.raise_for_status()
    results = resp.json().get("query", {}).get("search", [])
    return [r["title"] for r in results]


def _get_image_url(title: str) -> str:
    params = {
        "action": "query",
        "format": "json",
        "prop": "imageinfo",
        "titles": title,
        "iiprop": "url",
        "iiurlwidth": 1080,
    }
    resp = requests.get(COMMONS_API, params=params, timeout=30, headers={"User-Agent": USER_AGENT})
    resp.raise_for_status()
    pages = resp.json().get("query", {}).get("pages", {})
    for _, page in pages.items():
        info = page.get("imageinfo", [])
        if info:
            return info[0].get("thumburl") or info[0].get("url")
    return ""


def download_images(query: str, out_dir: str, count: int) -> List[str]:
    ensure_dir(out_dir)
    titles = _search_commons(query, limit=25)
    random.shuffle(titles)
    paths = []
    for title in titles:
        if len(paths) >= count:
            break
        url = _get_image_url(title)
        if not url:
            continue
        ext = os.path.splitext(url)[1].split("?")[0] or ".jpg"
        filename = f"image_{len(paths) + 1:02d}{ext}"
        out_path = str(Path(out_dir) / filename)
        try:
            r = requests.get(url, timeout=60, headers={"User-Agent": USER_AGENT})
            r.raise_for_status()
            Path(out_path).write_bytes(r.content)
            paths.append(out_path)
        except Exception:
            continue
    return paths
