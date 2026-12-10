"""Browser audit of the synthetic demo. No patient data or external navigation."""
import json
import subprocess
import sys
import time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "audit-output"
OUT.mkdir(exist_ok=True)
BASE = "http://127.0.0.1:8765"
server = subprocess.Popen([sys.executable, "-m", "http.server", "8765", "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
results = []
try:
    for _ in range(50):
        try:
            with urlopen(BASE, timeout=1) as response:
                if response.status == 200:
                    break
        except OSError:
            time.sleep(.1)
    else:
        raise RuntimeError("Servidor de QA indisponível")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for label, size in [("desktop", {"width":1440,"height":900}), ("mobile", {"width":390,"height":844})]:
            context = browser.new_context(viewport=size, accept_downloads=True)
            external = []
            errors = []
            def intercept(route):
                if route.request.url.startswith(BASE + "/") or route.request.url.startswith("blob:"):
                    route.continue_()
                else:
                    external.append(route.request.url)
                    route.abort()
            context.route("**/*", intercept)
            page = context.new_page()
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            try:
                page.goto(BASE + "/")
                expect(page.get_by_role("heading", name="Endocrinologia, em sistema.")).to_be_visible()
                expect(page.locator("nav a")).to_have_count(11)
                page.screenshot(path=OUT / f"{label}-overview.png", full_page=True)
                page.locator("#search").fill("tireoide")
                expect(page.locator("nav a")).to_have_count(1)
                page.locator("#search").fill("")
                page.locator("nav").get_by_role("link", name="Diabetes", exact=True).click()
                expect(page.get_by_role("heading", name="Registros glicêmicos")).to_be_visible()
                expect(page.locator("tbody tr")).to_have_count(5)
                expect(page.locator("tbody")).to_contain_text("Ilegível")
                expect(page.locator("tbody")).to_contain_text("Ausente")
                page.screenshot(path=OUT / f"{label}-diabetes.png", full_page=True)
                page.locator("nav").get_by_role("link", name="Central de ingestão").click()
                export = page.get_by_role("button", name="Exportar JSON sintético")
                expect(export).to_be_disabled()
                page.get_by_role("button", name="Conferir exemplo").click()
                expect(export).to_be_enabled()
                with page.expect_download() as info:
                    export.click()
                path = info.value.path()
                data = json.loads(Path(path).read_text())
                assert data["caseId"] == "DEMO-001" and data["source"] == "synthetic-demo"
                assert data["observations"][2]["value"] is None
                page.screenshot(path=OUT / f"{label}-inbox.png", full_page=True)
                page.reload()
                expect(page.get_by_role("button", name="Exportar JSON sintético")).to_be_disabled()
                for slug in ["obesidade","tireoide","adrenal","hipofise","osseo","lipidios","reprodutiva","evidence"]:
                    page.goto(BASE + "/#/" + slug)
                    expect(page.locator("main h1")).to_be_visible()
                    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), f"Overflow: {slug}"
                assert page.evaluate("localStorage.length === 0 && sessionStorage.length === 0")
                assert not context.cookies()
                assert not external, f"Requisições externas: {external}"
                assert not errors, f"Erros JS: {errors}"
                results.append({"viewport":label,"status":"PASS"})
            except Exception:
                page.screenshot(path=OUT / f"{label}-failure.png", full_page=True)
                results.append({"viewport":label,"status":"FAIL"})
                raise
            finally:
                context.close()
        browser.close()
finally:
    (OUT / "browser-results.json").write_text(json.dumps(results, indent=2))
    server.terminate()
    server.wait(timeout=5)
