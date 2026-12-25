"""Rebuild, check links and decode every frame in the shipped videos."""
from pathlib import Path
import base64
import json
import os
import re
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
os.chdir(root)
subprocess.run([sys.executable, "build.py"], check=True)
page = Path("offline/index.html").read_text(encoding="utf8")
scripts = re.findall(r"<script>(.*?)</script>", page, re.S)
assert len(scripts) == 2
subprocess.run(["node", "--check"], input="\n".join(scripts), text=True, check=True)
data = json.loads(scripts[0].removeprefix("const DB=").removesuffix(";"))
packs=data.pop('packs')
assert set(packs)=={'ko','en','vi','th'}
assert len({p['movies'][k] for p in [data,*packs.values()] for k in p['demos']})==210
duration=data["seconds"]
for locale, data in [('zh',data),*packs.items()]:
    print(locale)
    assert [len(data[k]) for k in ('guides','issues','paths','movies')]==[47,56,6,42]
    folder = Path('src/media') / (locale if locale!='zh' else '')
    assert len(set(row[1] for row in data["issues"])) == len(data["issues"])
    assert all(all(s.strip() for s in row) for row in data["issues"])
    assert all(len(p[3].split()) == len(set(p[3].split())) for p in data["paths"])
    assert all(d["title"] and d["summary"] and "<li>" in d["body"] for d in data["guides"].values())
    missing = set(data["guides"]) - {row[3] for row in data["issues"]}
    assert not missing, f"Guides without troubleshooting entries: {sorted(missing)}"
    ffmpeg = os.environ.get("FFMPEG", "ffmpeg")
    total = 0
    for key, steps in data["demos"].items():
        movie = base64.b64decode(data["movies"][key].split(",")[1], validate=True)
        assert movie == (folder / (key+".mp4")).read_bytes()
        assert base64.b64decode(data["posters"][key].split(",")[1]).startswith(b"\xff\xd8")
        result = subprocess.run([ffmpeg, "-v", "error", "-xerror", "-progress", "pipe:1",
                                 "-i", "pipe:0", "-map", "0:v:0", "-f", "null", "-"],
                                input=movie, capture_output=True)
        assert not result.returncode, result.stderr
        stats = dict(line.split("=", 1) for line in result.stdout.decode().splitlines() if "=" in line)
        assert int(stats["frame"]) == len(steps) * 60, (key, stats)
        assert abs(int(stats["out_time_us"]) / 1000000 - len(steps)*duration[key]) < .1, (key, stats)
        total += len(steps)
        print(key, len(steps), "steps", stats["frame"], "frames")
    print("All checks passed.", total, "steps,", sum(duration[k]*len(v) for k,v in data["demos"].items()), "seconds")
