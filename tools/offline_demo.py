from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root / ".local/artifacts"
out.mkdir(parents=True, exist_ok=True)


def read(name):
    return (root / name).read_text(encoding="utf-8")


def module(name):
    source = read(name)
    return "data:text/javascript;base64," + b64encode(source.encode()).decode()


wasm = b64encode((root / "dist/engine_bg.wasm").read_bytes()).decode()
engine = module("dist/engine.js")
adapter = read("dist/index.js").replace("./engine.js", engine)
adapter_url = "data:text/javascript;base64," + b64encode(adapter.encode()).decode()
js = read("examples/demo.js").replace("../dist/index.js", adapter_url).replace(
    "await createText()", f"await createText(Uint8Array.from(atob('{wasm}'), c=>c.charCodeAt(0)))"
)
html = read("examples/index.html").replace(
    '<link rel="stylesheet" href="./demo.css">', "<style>" + read("examples/demo.css") + "</style>"
).replace('<script type="module" src="demo.js"></script>', '<script type="module">' + js + '</script>')
licenses = read("LICENSE") + read("THIRD_PARTY_NOTICES.md")
(out / "cvit-text-demo.html").write_text(html + "\n<!--" + licenses.replace("--", "—") + "-->", encoding="utf-8")

# Keep headless measurements independent of network and debugger attachment.
runner = read("benchmarks/web/run.js").replace("../../dist/index.js", adapter_url).replace(
    "./control.js", module("benchmarks/web/control.js")
)
runner_url = "data:text/javascript;base64," + b64encode(runner.encode()).decode()
(out / "measure.html").write_text(f"""<!doctype html><pre>waiting</pre>
<script type="module">
import {{run}} from '{runner_url}';
const bytes=Uint8Array.from(atob('{wasm}'),c=>c.charCodeAt(0));
document.querySelector('pre').textContent=JSON.stringify(await run(new WebAssembly.Module(bytes)));
</script>""", encoding="utf-8")
