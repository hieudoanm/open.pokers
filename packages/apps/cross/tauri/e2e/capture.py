#!/usr/bin/env python3
"""Headless screenshot capture for the pokers desktop app frontend.

Serves the static export (../out) and drives it with Playwright chromium —
no Tauri shell or screen-recording permission needed. Captures the equity
simulator, hand evaluator, and fixed-limit playground in light and dark themes into
e2e/screenshots/{light,dark}/.

Prereqs:
    pnpm build            # produces out/ (static export)
    playwright install chromium   # one-time browser download

Usage:
    python3 e2e/capture.py
"""

import functools
import http.server
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

APP_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = APP_DIR / "out"
SHOTS_DIR = Path(__file__).resolve().parent / "screenshots"

VIEWPORT = {"width": 1440, "height": 900}
DEVICE_SCALE = 2
THEMES = ["light", "dark"]


def serve_out() -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT_DIR))
    server = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, port


def shot(page, theme: str, name: str, index: int) -> None:
    dest = SHOTS_DIR / theme / f"{index:02d}-{name}.png"
    dest.parent.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(dest), full_page=False)
    print(f"  {theme}/{dest.name}")


def wait_tool_ready(page) -> None:
    # WasmGate swaps the spinner for the tool once ensureWasm() resolves.
    page.wait_for_selector("text=Loading WebAssembly engine", state="detached", timeout=30000)


def capture_theme(browser, base: str, theme: str) -> None:
    context = browser.new_context(
        viewport=VIEWPORT,
        device_scale_factor=DEVICE_SCALE,
    )
    # The layout boot script reads 'pokers-theme' from localStorage before
    # first paint; seed it so the correct daisyUI theme is active.
    context.add_init_script(
        f"localStorage.setItem('pokers-theme', 'pokers-{theme}');"
    )
    page = context.new_page()
    console_errors: list[str] = []
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: console_errors.append(str(err)))

    # --- equity simulator ---
    page.goto(f"{base}/", wait_until="networkidle")
    wait_tool_ready(page)
    page.wait_for_selector("text=Simulation input")
    shot(page, theme, "equity-default", 1)

    page.click("button:has-text('Run 10,000 simulations')")
    page.wait_for_selector("text=Expected pot share", timeout=60000)
    shot(page, theme, "equity-result", 2)

    # --- hand evaluator ---
    page.goto(f"{base}/evaluate", wait_until="networkidle")
    wait_tool_ready(page)
    page.wait_for_selector("text=Cards")
    shot(page, theme, "evaluate-default", 3)

    page.click("button:has-text('Deal random hand')")
    page.click("button:has-text('Evaluate hand')")
    page.wait_for_selector("text=Best hand", timeout=30000)
    shot(page, theme, "evaluate-result", 4)

    # --- fixed-limit multiplayer playground ---
    page.goto(f"{base}/playground", wait_until="networkidle")
    wait_tool_ready(page)
    page.wait_for_selector("text=Computer players")
    shot(page, theme, "playground-default", 5)

    page.select_option("select[aria-label='Computer players']", "1")
    page.wait_for_selector("text=2/10 players")
    page.click("button:has-text('Fold')")
    page.wait_for_selector("text=uncontested", timeout=30000)
    shot(page, theme, "playground-result", 6)

    page.click("button:has-text('Deal next hand')")
    page.wait_for_selector("text=hand 2", timeout=30000)
    shot(page, theme, "playground-next-hand", 7)

    if console_errors:
        print(f"  warning: {len(console_errors)} console error(s):")
        for err in console_errors[:5]:
            print(f"    {err}")
    context.close()


def main() -> int:
    if not (OUT_DIR / "index.html").exists():
        print("out/ not found — run `pnpm build` first", file=sys.stderr)
        return 1

    server, port = serve_out()
    base = f"http://127.0.0.1:{port}"
    print(f"serving {OUT_DIR} at {base}")
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for theme in THEMES:
                print(f"theme: {theme}")
                capture_theme(browser, base, theme)
            browser.close()
    finally:
        server.shutdown()
    print(f"screenshots → {SHOTS_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
