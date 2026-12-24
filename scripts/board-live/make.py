"""Offline export. python make.py  •  python make.py --only 0 3 6  •  python make.py --skip-existing"""

import argparse
import base64
import json
import os
import shutil
import subprocess as sp
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler
from http.server import ThreadingHTTPServer as HTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

R = Path(__file__).resolve().parent
os.chdir(R)
B = R / "build"
O = B / "exports"
O.mkdir(parents=True, exist_ok=True)
plan = json.loads(Path("shots.json").read_text(encoding="utf-8"))
case = R / "arbuz.mp4"
if not case.exists():
    shutil.copyfile(
        R
        / "../../docs/sources/superapp/2026-12-23/freedom-grocery-best-case-v2_oRACeOY6.mp4",
        case,
    )


class Handle(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_POST(self):
        assert self.path == "/f"
        data = self.rfile.read(int(self.headers["content-length"]))
        assert data[:2] == b"\xff\xd8"
        self.server.pipe.write(data)
        self.send_response(204)
        self.end_headers()

    def log_message(self, *args):
        pass


def boot(page):
    libraries = [
        i for i in ("demo/demo.js", "studio/studio.js", "movie.js") if Path(i).exists()
    ]
    files = [
        i.as_posix()
        for d in ("art", "studio", "demo")
        for i in sorted(Path(d).glob("*.*"))
        if i.suffix in (".png", ".jpg", ".webp")
    ]
    # Serve just one in-memory document plus preloaded images, zero internet requests.
    doc = (
        '<!doctype html><meta charset=utf-8><link rel="icon" href="data:,"><style>'
        + Path("type.css").read_text(encoding="utf-8")
        + '</style><body style="margin:0"><canvas width="1920" height="1080"></canvas>'
        + "".join(
            "<script>" + Path(fn).read_text(encoding="utf-8") + "</script>"
            for fn in libraries
        )
        + """<script>
    window.init=async function(keys){
      let cx=document.querySelector('canvas'),ct=cx.getContext('2d',{alpha:false,willReadFrequently:true}),im={};
      for (let k of keys) {let a=im[k]=new Image;a.src='/'+k}
      await Promise.all([...Object.values(im).map(a=>a.decode()), ...[400,500,600,700,800,900].map(w=>document.fonts.load(w+' 50px Onest','Год 2026 A'))]);
      window.draw=(i,t)=>{ct.save();ct.setTransform(1,0,0,1,0,0);ct.imageSmoothingQuality="low";
        if(i===6||i===7)Cabinet(ct,i,t,im);
        else if(i===13)Studio(ct,i,t,im);else Film(ct,i,t,im);
        ct.restore()};
      window.frame=([i,t])=>{draw(i,t);return cx.toDataURL("image/jpeg",.94).split(",")[1]};
      window.shoot=async ([i,n])=>{
        let prev=Promise.resolve();
        for(let k=0;k<n;k++){
          draw(i,k/30);
          const buf=await new Promise(r=>cx.toBlob(r,'image/jpeg',.94));await prev;
          prev=fetch('/f',{method:'POST',body:buf}).then(a=>{if(!a.ok)throw Error(a.status)})
        }await prev
      }
    }
    </script>"""
    )
    (B / "render.html").write_text(doc, encoding="utf-8")
    page.goto(f"http://127.0.0.1:{server.server_port}/build/render.html")
    page.evaluate("(a)=>init(a)", files)


def out(q):
    return O / f"{q['i']:02d}.mp4"


def shoot(p, i, dest, frames):
    tmp = dest.with_suffix(".render.mp4")
    f = sp.Popen(
        (
            [
                "ffmpeg",
                "-v",
                "error",
                "-nostdin",
                "-y",
                "-threads",
                "1",
                "-filter_threads",
                "1",
                "-f",
                "image2pipe",
                "-framerate",
                "30",
                "-vcodec",
                "mjpeg",
                "-i",
                "pipe:0",
                "-map",
                "0:v",
                "-an",
                "-vf",
                "scale=1920:1080:flags=fast_bilinear:in_range=pc:out_range=tv:out_color_matrix=bt709,setsar=1",
                "-pix_fmt",
                "yuv420p",
                "-colorspace",
                "bt709",
                "-color_primaries",
                "bt709",
                "-color_trc",
                "bt709",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-crf",
                "18",
                "-profile:v",
                "high",
                "-level:v",
                "4.0",
                "-threads",
                "2",
                "-g",
                "60",
                "-video_track_timescale",
                "15360",
                "-movflags",
                "+faststart",
            ]
            + [tmp]
        ),
        stdin=sp.PIPE,
    )
    server.pipe = f.stdin
    start = time.monotonic()
    try:
        p.evaluate("a=>shoot(a)", [i, frames])
    finally:
        f.stdin.close()
        assert not f.wait()
    assert (
        int(
            sp.check_output(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-select_streams",
                    "v:0",
                    "-show_entries",
                    "stream=nb_frames",
                    "-of",
                    "csv=p=0",
                    tmp,
                ]
            ).split(b",")[0]
        )
        == frames
    )
    tmp.replace(dest)
    print(
        "Saved",
        dest.name,
        frames,
        "frames",
        round(frames / (time.monotonic() - start), 1),
        "fps",
        flush=True,
    )


def join():
    filelist = O / "order.txt"
    filelist.write_text(
        "".join(f"file '{out(q).name}'\nduration {q['len']:.6f}\n" for q in plan)
    )
    sp.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            filelist,
            "-map",
            "0:v:0",
            "-c:v",
            "copy",
            "-an",
            B / "silent.mp4",
        ],
        check=True,
    )
    sec = sum(q["len"] for q in plan[:11])
    sp.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            B / "silent.mp4",
            "-itsoffset",
            str(sec),
            "-i",
            case,
            "-map",
            "0:v",
            "-map",
            "1:a",
            "-c",
            "copy",
            "-movie_timescale",
            "48000",
            "-video_track_timescale",
            "15360",
            "-movflags",
            "+faststart",
            B / "Freedom-Premiere.mp4",
        ],
        check=True,
    )


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--only", type=int, nargs="+")
    a.add_argument("--skip-existing", action="store_true")
    a.add_argument("--samples", nargs="+", help="0:1.0,2.5 3:4,7")
    a.add_argument("--join", action="store_true")
    a.add_argument("--tests", action="store_true")
    args = a.parse_args()
    if not args.join:
        server = HTTPServer(("127.0.0.1", 0), Handle)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                executable_path=os.getenv("CHROMIUM")
                or shutil.which("chromium")
                or shutil.which("google-chrome"),
                args=[
                    "--disable-dev-shm-usage",
                    "--no-sandbox",
                    "--no-proxy-server",
                    "--disable-gpu",
                ],
            )
            page = browser.new_page(viewport={"width": 1920, "height": 1080})
            page.on("pageerror", lambda e: print("JS:", e, flush=True))
            page.on(
                "console",
                lambda e: print(e.text, flush=True) if e.type == "error" else None,
            )
            boot(page)
            if args.samples:
                for row in args.samples:
                    k, times = row.split(":")
                    for v in times.split(","):
                        (B / f"s{k}_{v}.jpg").write_bytes(
                            base64.b64decode(
                                page.evaluate("a=>frame(a)", [int(k), float(v)])
                            )
                        )
            elif args.tests:
                for z, i in [("A", 0), ("B", -1)]:
                    shoot(page, i, B / f"test-{z}.mp4", 300)
            else:
                for q in plan:
                    if args.only and q["i"] not in args.only:
                        continue
                    if q["i"] == 11:
                        shutil.copyfile(case, out(q))
                    elif not (args.skip_existing and out(q).exists()):
                        shoot(page, q["i"], out(q), round(q["len"] * 30))
                if not args.only:
                    (B / "poster.jpg").write_bytes(
                        base64.b64decode(page.evaluate("a=>frame(a)", [0, 2.5]))
                    )
            browser.close()
    if not (args.samples or args.tests or args.only):
        join()
        for fn in ("player.py", "speaker.py", "verify.py"):
            sp.run([sys.executable, fn], check=True)
