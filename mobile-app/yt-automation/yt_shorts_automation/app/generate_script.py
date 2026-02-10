import json
import random
import textwrap
from typing import Tuple

import requests

from app.utils import Config, get_openai_key


US_TOPICS = [
    "Statue of Liberty",
    "Grand Canyon",
    "Yellowstone National Park",
    "Yosemite National Park",
    "Mount Rushmore",
    "Independence Hall",
    "Liberty Bell",
    "Golden Gate Bridge",
    "Hoover Dam",
    "Brooklyn Bridge",
    "Transcontinental Railroad",
    "Erie Canal",
    "Wright brothers' first flight",
    "Apollo 11",
    "Manhattan Project",
    "The Louisiana Purchase",
    "The Homestead Act",
    "The Civil Rights Act of 1964",
    "The Underground Railroad",
    "The Oregon Trail",
    "Ellis Island",
    "The Panama Canal (US role)",
    "The Alaska Purchase",
    "The Dust Bowl",
    "The New Deal",
    "The Marshall Plan",
    "The Space Race",
    "The National Park Service",
    "Route 66",
    "The Pony Express",
    "Harlem Renaissance",
    "The Boston Tea Party",
    "The Battle of Gettysburg",
    "The Emancipation Proclamation",
    "The Statue of Liberty dedication",
    "The Louisiana Purchase Expedition",
    "The first transatlantic telegraph",
    "The first US census",
    "The opening of the Smithsonian",
    "The building of the Interstate Highway System",
    "The creation of the USDA",
    "The founding of the Red Cross (US chapter)",
    "The 1906 San Francisco earthquake",
    "The 1939 World's Fair",
    "The Apollo program",
    "The launch of Hubble",
    "The first Super Bowl",
]


def _pad_to_length(topic: str, script: str, target_words: int) -> str:
    fillers = [
        f"{topic} remains a landmark in U.S. history and culture.",
        "Its impact is still visible in daily life and modern infrastructure.",
        "Historians use it to explain how the country changed over time.",
        "The story behind it connects people, places, and technology.",
        "It continues to attract visitors and researchers today.",
    ]
    words = script.split()
    i = 0
    while len(words) < target_words and i < len(fillers):
        script = script.rstrip(".") + ". " + fillers[i]
        words = script.split()
        i += 1
    return script


def _fallback_fact(target_words: int) -> Tuple[str, str, str]:
    facts = [
        (
            "Route 66",
            "Route 66 helped connect the Midwest to the West Coast and became a symbol of American road travel. It shaped towns, diners, and roadside culture across eight states.",
        ),
        (
            "Hoover Dam",
            "Hoover Dam was completed in 1936 and turned the Colorado River into a major source of power and water. It fueled growth across the Southwest for decades.",
        ),
        (
            "Golden Gate Bridge",
            "The Golden Gate Bridge opened in 1937 and became one of the most recognizable American landmarks. It linked San Francisco to Marin County and transformed regional travel.",
        ),
    ]
    topic, script = random.choice(facts)
    script = _pad_to_length(topic, script, target_words)
    hook = topic
    return hook, script, topic


def _pick_topic(used: set) -> str:
    pool = [t for t in US_TOPICS if t not in used]
    if not pool:
        return random.choice(US_TOPICS)
    return random.choice(pool)


def generate_script(cfg: Config, used_topics: set) -> Tuple[str, str, str]:
    length_sec = cfg.raw["project"]["length_sec"]
    target_words = max(70, int(length_sec * 2.7))

    if not cfg.raw.get("openai", {}).get("enabled", True):
        return _fallback_fact(target_words)

    api_key = get_openai_key(cfg)
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY. Set it in your environment or disable openai.enabled in config.yaml.")

    topic = _pick_topic(used_topics)
    model = cfg.raw.get("openai", {}).get("model", "gpt-4o-mini")
    prompt = textwrap.dedent(
        f"""
        Create ONE original US history fact short script about: {topic}.
        Requirements:
        - Spoken length: ~{length_sec} seconds (approx 2.7-3 words/sec, {target_words} words)
        - 3-5 sentences, concise
        - Must be accurate and well-known
        - No speculation
        - Return JSON only with keys: hook, script
        - hook <= 50 characters
        """
    ).strip()

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": "You write short, factual US history scripts."},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.7,
    }

    resp = requests.post(
        "https://api.openai.com/v1/chat/completions",
        headers={"Authorization": f"Bearer {api_key}"},
        json=payload,
        timeout=60,
    )
    resp.raise_for_status()
    content = resp.json()["choices"][0]["message"]["content"].strip()

    try:
        data = json.loads(content)
        hook = data["hook"].strip()
        script = data["script"].strip()
        script = _pad_to_length(topic, script, target_words)
        return hook, script, topic
    except Exception:
        start = content.find("{")
        end = content.rfind("}")
        if start != -1 and end != -1:
            data = json.loads(content[start : end + 1])
            hook = data["hook"].strip()
            script = data["script"].strip()
            script = _pad_to_length(topic, script, target_words)
            return hook, script, topic
        raise
