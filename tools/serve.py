from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = [ROOT / folder for folder in ("examples", "dist", "benchmarks/web")]


class Demo(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        file = Path(super().translate_path(path)).resolve()
        return str(file) if any(file.is_relative_to(p) for p in PUBLIC) else str(ROOT / "404.invalid")

    def list_directory(self, path):
        self.send_error(404)


if __name__ == "__main__":
    from functools import partial
    ThreadingHTTPServer(("127.0.0.1", 8719), partial(Demo, directory=str(ROOT))).serve_forever()
