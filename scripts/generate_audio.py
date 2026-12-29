import asyncio
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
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
    pat = re.compile(rf"(?:{field_pattern}):\s*(?:'((?:\\.|[^'\\])*)'|\"((?:\\.|[^\"\\])*)\")")
    for m in pat.finditer(text):
        raw = m.group(1) if m.group(1) is not None else m.group(2)
        if raw:
            out.append(raw.replace(r"\'", "'").replace(r'\"', '"'))
    return out


def dump_curriculum_and_words_via_node():
    node_code = r"""
import { UNITS } from './src/data/curriculum.js';
import { WORD_DICT } from './src/data/wordDict.js';

const defaultTexts = [];
const partnerTexts = [];

for (const u of UNITS) {
  if (u.hero?.en) defaultTexts.push(u.hero.en);
  for (const c of u.hero?.chunks || []) {
    if (c.en) defaultTexts.push(c.en);
  }
  for (const b of u.hero?.blocks || []) {
    if (b.en) defaultTexts.push(b.en);
  }
  for (const d of u.drills || []) {
    if (d.fullEn) defaultTexts.push(d.fullEn);
  }
  const pName = u.roleplay?.partner?.name || '';
  for (const t of u.roleplay?.turns || []) {
    if (t.npcEn) partnerTexts.push([pName, t.npcEn]);
    for (const r of t.replies || []) {
      if (r.en) defaultTexts.push(r.en);
    }
  }
}

for (const w of Object.keys(WORD_DICT)) {
  defaultTexts.push(w);
}

console.log(JSON.stringify({ defaultTexts, partnerTexts }));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", node_code],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(proc.stdout)


def collect_items():
    """Extract all 90-day hero sentences, chunks, Lego blocks, drills, 3-turn roleplay lines, starter reviews, and dictionary words."""
    tasks = {}  # (voice, norm_key) -> (clean_text, filename)

    def add(text: str, voice: str = DEFAULT_VOICE):
        clean = re.sub(r"\s+", " ", text.replace("**", "").strip())
        if not clean:
            return
        k = (voice, norm_key(clean))
        if k not in tasks:
            tasks[k] = (clean, hash_name(voice, clean))

    dumped = dump_curriculum_and_words_via_node()
    for s in dumped["defaultTexts"]:
        add(s, DEFAULT_VOICE)

    for p_name, npc_en in dumped["partnerTexts"]:
        p_voice = PARTNER_VOICES.get(p_name, DEFAULT_VOICE)
        add(npc_en, p_voice)

    # Starter review sentences in storage.js
    storage_path = ROOT / "src" / "utils" / "storage.js"
    if storage_path.exists():
        txt = storage_path.read_text(encoding="utf-8")
        for s in extract_js_string_values(txt, "en"):
            add(s, DEFAULT_VOICE)

    # Preview test sentence in Settings
    add("Hi there! Take your time, you're doing great.", DEFAULT_VOICE)

    return tasks


async def synth_one(sem, voice: str, text: str, out_path: Path, retries: int = 5):
    if out_path.exists() and out_path.stat().st_size > 400:
        return True, False
    async with sem:
        for attempt in range(retries):
            try:
                comm = edge_tts.Communicate(text, voice=voice, rate="-4%")
                await comm.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 200:
                    return True, True
            except Exception as e:
                if attempt == retries - 1:
                    print(f"FAIL [{voice}] {text!r}: {e}", flush=True)
                    return False, False
                await asyncio.sleep(1.2 * (attempt + 1))
    return False, False


async def main():
    dry_run = "--dry-run" in sys.argv
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    tasks = collect_items()

    cached = sum(
        1
        for (_, _), (_, fname) in tasks.items()
        if (AUDIO_DIR / fname).exists() and (AUDIO_DIR / fname).stat().st_size > 400
    )
    needed = len(tasks) - cached
    print(f"Total unique studio audio clips: {len(tasks)} | Already cached: {cached} | To synthesize: {needed}", flush=True)

    if dry_run:
        return

    sem = asyncio.Semaphore(10)
    items = list(tasks.items())
    results = [False] * len(items)
    done_new = 0

    # Run in batches of 120 so progress prints steadily and connections stay healthy
    batch_size = 120
    for start in range(0, len(items), batch_size):
        batch = items[start : start + batch_size]
        coros = [
            synth_one(sem, voice, clean, AUDIO_DIR / fname)
            for (voice, _), (clean, fname) in batch
        ]
        batch_res = await asyncio.gather(*coros)
        for offset, (ok, newly_synthesized) in enumerate(batch_res):
            results[start + offset] = ok
            if newly_synthesized:
                done_new += 1
        if start + batch_size < len(items) and any(n for _, n in batch_res):
            print(f"Progress: {min(start + batch_size, len(items))}/{len(items)} checked ({done_new} new clips synthesized)", flush=True)

    # Automatic second retry pass for any transient failures
    failed_indices = [i for i, ok in enumerate(results) if not ok]
    if failed_indices:
        print(f"Retrying {len(failed_indices)} failed clips with lower concurrency...", flush=True)
        await asyncio.sleep(2.0)
        sem_retry = asyncio.Semaphore(4)
        for i in failed_indices:
            (voice, _), (clean, fname) = items[i]
            ok, newly = await synth_one(sem_retry, voice, clean, AUDIO_DIR / fname, retries=5)
            results[i] = ok
            if newly:
                done_new += 1

    ok_count = sum(1 for r in results if r)
    print(f"Synthesized/ready {ok_count}/{len(results)} clips successfully ({done_new} newly generated).", flush=True)

    default_map = {}
    partner_map = {}
    used_files = set()
    total_bytes = 0
    for ok, ((voice, nkey), (_, fname)) in zip(results, items):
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

    if ok_count == len(results):
        removed = 0
        for existing in AUDIO_DIR.glob("*.mp3"):
            if existing.name not in used_files:
                existing.unlink(missing_ok=True)
                removed += 1
        if removed:
            print(f"Pruned {removed} unused old MP3 files.", flush=True)

    js = (
        "// Auto-generated studio neural audio manifest (textbook-grade human voices)\n"
        f"export const PARTNER_VOICE_MAP = {json.dumps(PARTNER_VOICES, ensure_ascii=False, indent=2)};\n\n"
        f"export const AUDIO_DEFAULT = {json.dumps(default_map, ensure_ascii=False)};\n\n"
        f"export const AUDIO_PARTNER = {json.dumps(partner_map, ensure_ascii=False)};\n"
    )
    MANIFEST_JS.write_text(js, encoding="utf-8")
    print(f"Wrote {MANIFEST_JS} | Total audio size: {total_bytes / (1024*1024):.2f} MB", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
