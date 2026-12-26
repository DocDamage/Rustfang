"""Rustfang desktop launcher: same-origin loopback bridge, SDL on main thread, bounded actuator commands."""
import argparse
import json
import os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from queue import SimpleQueue
import secrets
import shutil
import subprocess
import threading
import time
import webbrowser
from sdl_input import SDLInput

ROOT = Path(__file__).resolve().parents[1]


def run():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sdl", help="Path to SDL2 dynamic library")
    parser.add_argument("--steam-bridge", help="Compiled rustfang_steam library from authorized Steamworks SDK")
    parser.add_argument("--steam-manifest", help="Optional published Steam Input action manifest path")
    parser.add_argument("--browser", help="Chromium/Chrome/Edge executable")
    parser.add_argument("--port", type=int, default=8765, help="Fixed loopback port preserves local game settings")
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    if args.steam_bridge:
        from steam_input import SteamInput
        backend = SteamInput(args.steam_bridge, args.steam_manifest)
    else:
        backend = SDLInput(args.sdl)
    token = secrets.token_urlsafe(32)
    commands = SimpleQueue()
    state = {"pads": [], "last": time.monotonic()}
    timed_out = False
    origin = ""

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(ROOT), **kw)

        def log_message(self, fmt, *args):
            pass

        def authorized(self):
            return (self.headers.get("X-Rustfang-Key") == token
                    and self.headers.get("Host") == origin.removeprefix("http://")
                    and self.headers.get("Origin", origin) == origin)

        def do_GET(self):
            if self.path != "/__native/pads":
                # The game is static; deny dotfiles and directory listings.
                if any(part.startswith(".") and part for part in self.path.split("/")):
                    self.send_error(404)
                    return
                return super().do_GET()
            if not self.authorized():
                self.send_error(403)
                return
            state["last"] = time.monotonic()
            body = json.dumps(state["pads"], separators=(",", ":")).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def list_directory(self, path):
            self.send_error(404)

        def do_POST(self):
            if self.path != "/__native/effect" or not self.authorized():
                self.send_error(403)
                return
            try:
                n = int(self.headers.get("Content-Length", "0"))
                if not 0 < n <= 1024:
                    raise ValueError("size")
                data = json.loads(self.rfile.read(n))
                if data.get("action") not in ("rumble", "adaptive", "led", "stop", "context"):
                    raise ValueError("action")
                if commands.qsize() >= 128:
                    raise ValueError("queue")
                commands.put(data)
            except (ValueError, TypeError, KeyError, AttributeError):
                self.send_error(400)
                return
            self.send_response(204)
            self.end_headers()

    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    origin = f"http://127.0.0.1:{server.server_port}"
    url = f"{origin}/?native={token}"
    threading.Thread(target=server.serve_forever, daemon=True).start()
    print(url, flush=True)
    browser = args.browser or next((shutil.which(x) for x in ("msedge", "chrome", "chromium", "google-chrome")
                                    if shutil.which(x)), None)
    if not browser and os.name == "nt":
        for base in ("ProgramFiles", "ProgramFiles(x86)", "LocalAppData"):
            for rel in ("Microsoft/Edge/Application/msedge.exe", "Google/Chrome/Application/chrome.exe"):
                candidate = Path(os.environ.get(base, "/not-found")) / rel
                if candidate.is_file():
                    browser = str(candidate)
                    break
            if browser:
                break
    if not args.no_browser:
        if browser:
            subprocess.Popen([browser, "--app=" + url])
        else:
            webbrowser.open(url)
    try:
        while True:
            state["pads"] = backend.snapshot()
            for _ in range(128):
                if commands.empty():
                    break
                try:
                    backend.command(commands.get())
                except (ValueError, TypeError, KeyError, OverflowError):
                    pass
            stale = time.monotonic() - state["last"] > 0.5
            if stale and not timed_out:
                backend.stop_all()
            timed_out = stale
            time.sleep(0.008)
    except KeyboardInterrupt:
        pass
    finally:
        server.shutdown()
        server.server_close()
        backend.close()


if __name__ == "__main__":
    run()
