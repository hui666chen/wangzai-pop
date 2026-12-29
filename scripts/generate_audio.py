import asyncio
import hashlib
import json
import re
from pathlib import Path
import edge_tts

ROOT = Path(r"C:\Users\27430\.gemini\antigravity\scratch\softspeak-english")
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST_JS = ROOT / "src" / "data" / "audioManifest.js"

# Textbook-grade warm neural studio voices per speaker role
DEFAULT_VOICE = "en-US-JennyNeural"
PARTNER_VOICES = {
    "Mia": "en-US-AriaNeural",
    "Sam": "en-US-AndrewNeural",
    "Lily": "en-US-AriaNeural",
    "Leo": "en-US-GuyNeural",
    "Amy": "en-US-JennyNeural",
    "Emma": "en-GB-SoniaNeural",
    "Alex": "en-US-AndrewNeural",
    "Ben": "en-US-GuyNeural",
    "Chris": "en-US-BrianNeural",
    "David": "en-US-AndrewNeural",
    "Hannah": "en-GB-SoniaNeural",
    "Mark": "en-US-GuyNeural",
}


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", text.replace("**", "").strip()).lower()


def hash_name(voice: str, text: str) -> str:
    h = hashlib.sha1(f"{voice}|{norm_key(text)}".encode("utf-8")).hexdigest()[:12]
    return f"{h}.mp3"


def extract_js_string_values(text: str, field_pattern: str):
    out = []
    # Match single-quoted or double-quoted JS string literals with escaped quotes
    pat = re.compile(rf"(?:{field_pattern}):\s*(?:'((?:\\.|[^'\\])*)'|\"((?:\\.|[^\"\\])*)\")")
    for m in pat.finditer(text):
        raw = m.group(1) if m.group(1) is not None else m.group(2)
        if raw:
            out.append(raw.replace(r"\'", "'").replace(r'\"', '"'))
    return out


def collect_items():
    """Extract all v6.0 hero sentences, chunks, Lego blocks, drills, 3-turn roleplay lines, starter reviews, and dictionary words."""
    tasks = {}  # (voice, norm_key) -> (clean_text, filename)

    def add(text: str, voice: str = DEFAULT_VOICE):
        clean = re.sub(r"\s+", " ", text.replace("**", "").strip())
        if not clean:
            return
        k = (voice, norm_key(clean))
        if k not in tasks:
            tasks[k] = (clean, hash_name(voice, clean))

    curr_txt = (ROOT / "src" / "data" / "curriculum.js").read_text(encoding="utf-8")

    # Split per unit block so each unit's NPC lines get their own partner voice
    units_raw = re.split(r"(?=\{\s*id:\s*'(?:armor|life|travel|social|trade)-)", curr_txt)
    for chunk in units_raw[1:]:
        pm = re.search(r"partner:\s*\{\s*name:\s*'([^']+)'", chunk)
        p_voice = PARTNER_VOICES.get(pm.group(1), DEFAULT_VOICE) if pm else DEFAULT_VOICE

        for s in extract_js_string_values(chunk, "npcEn"):
            add(s, p_voice)
            add(s, DEFAULT_VOICE)

        for s in extract_js_string_values(chunk, "en|fullEn"):
            add(s, DEFAULT_VOICE)

    # Starter review sentences & FreeChat starter lines
    for rel in [r"src\utils\storage.js", r"src\components\FreeChatView.jsx"]:
        p = ROOT / rel
        if not p.exists():
            continue
        txt = p.read_text(encoding="utf-8")
        for s in extract_js_string_values(txt, "en|starterEn|replyEn|polishedEn"):
            add(s, DEFAULT_VOICE)

    # All single words from wordDict.js
    wd_txt = (ROOT / "src" / "data" / "wordDict.js").read_text(encoding="utf-8")
    for m in re.finditer(r"^\s*(?:'([^']+)'|\"([^\"]+)\"|([a-z0-9_-]+)):\s*\{", wd_txt, re.M | re.I):
        w = m.group(1) or m.group(2) or m.group(3)
        if w:
            add(w, DEFAULT_VOICE)

    # Preview test sentence in Settings
    add("Hi there! Take your time, you're doing great.", DEFAULT_VOICE)

    return tasks


async def synth_one(sem, voice: str, text: str, out_path: Path, retries: int = 4):
    if out_path.exists() and out_path.stat().st_size > 400:
        return True
    async with sem:
        for attempt in range(retries):
            try:
                comm = edge_tts.Communicate(text, voice=voice, rate="-4%")
                await comm.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 200:
                    return True
            except Exception as e:
                if attempt == retries - 1:
                    print(f"FAIL [{voice}] {text!r}: {e}")
                    return False
                await asyncio.sleep(0.9 * (attempt + 1))
    return False


async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    tasks = collect_items()
    print(f"Total unique studio audio clips to prepare: {len(tasks)}")

    sem = asyncio.Semaphore(14)
    coros = []
    meta = []
    for (voice, nkey), (clean, fname) in tasks.items():
        out_path = AUDIO_DIR / fname
        coros.append(synth_one(sem, voice, clean, out_path))
        meta.append((voice, nkey, fname))

    results = await asyncio.gather(*coros)
    ok_count = sum(1 for r in results if r)
    print(f"Synthesized {ok_count}/{len(results)} clips successfully.")

    default_map = {}
    partner_map = {}
    used_files = set()
    total_bytes = 0
    for ok, (voice, nkey, fname) in zip(results, meta):
        if not ok:
            continue
        p = AUDIO_DIR / fname
        if not p.exists():
            continue
        used_files.add(fname)
        total_bytes += p.stat().st_size
        if voice == DEFAULT_VOICE:
            default_map[nkey] = fname
        else:
            partner_map[f"{voice}|{nkey}"] = fname

    removed = 0
    for existing in AUDIO_DIR.glob("*.mp3"):
        if existing.name not in used_files:
            existing.unlink(missing_ok=True)
            removed += 1
    if removed:
        print(f"Pruned {removed} unused old MP3 files.")

    js = (
        "// Auto-generated studio neural audio manifest (textbook-grade human voices)\n"
        f"export const PARTNER_VOICE_MAP = {json.dumps(PARTNER_VOICES, ensure_ascii=False, indent=2)};\n\n"
        f"export const AUDIO_DEFAULT = {json.dumps(default_map, ensure_ascii=False)};\n\n"
        f"export const AUDIO_PARTNER = {json.dumps(partner_map, ensure_ascii=False)};\n"
    )
    MANIFEST_JS.write_text(js, encoding="utf-8")
    print(f"Wrote {MANIFEST_JS} | Total audio size: {total_bytes / (1024*1024):.2f} MB")


if __name__ == "__main__":
    asyncio.run(main())
