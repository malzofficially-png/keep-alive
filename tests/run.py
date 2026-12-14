"""Run the V2 simulations on the shipped files, each in a fresh browser profile."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for filename in ("suite.js", "natural.js", "check.js"):
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.on("console", lambda message: print(message.text))
        page.goto((ROOT.parent / "index.html").as_uri())
        page.wait_for_selector("body.loaded", state="attached")
        page.add_script_tag(path=str(ROOT / "helpers.js"))
        page.evaluate("() => { sound = false;\n" + (ROOT / filename).read_text() + "\n}")
        page.close()
    browser.close()
