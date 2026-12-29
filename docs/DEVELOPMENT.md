# Development / 开发

Use Python 3.10+ and Node.js 20+. No runtime packages are required by the page.

    python build.py
    node --test tests/core.test.js tests/ui.test.js tests/agent.test.js tests/compat.test.js
    python -m pip install PyYAML playwright
    python tests/yaml_check.py
    python tests/routes_check.py
    python -m playwright install chromium
    python tests/browser.py

Set CHROMIUM_PATH for a custom binary. CAPTURE=1 saves the dummy profile screenshot locally. The build inserts the demo, core and UI in the template and computes the script hash. Edit src/ and rebuild. Keep the built file in sync. Never replace the demo with real credentials. The build checks the SHA-256 of the LF-normalized demo before embedding it. An intentional change requires a synthetic fixture review, an updated digest in build.py and a review of the sample matching logic in src/core.js.

- core.js parses and validates a strict wg-quick subset. It emits a fixed YAML structure with JSON-quoted scalar values.
- ui.js handles input and Blob downloads. A revision counter discards stale file reads.
- Unit and simulated DOM tests exercise the built script. YAML tests use an independent parser. The browser suite runs offline at 1280, 360 and 390 CSS pixels.
- Check client behavior separately. Use a dedicated test peer, record app/core versions, check the active profile and rule mode. Verify handshake and the route of an actual request. A latency number alone is insufficient. Restore the prior VPN after failed tests. Never publish real endpoint values.
- Contributions should include a synthetic regression fixture and a test. Avoid new runtime dependencies or telemetry.

References: [Mihomo WireGuard](https://wiki.metacubex.one/config/proxies/wg/), [Concord compatibility](https://github.com/concord-net/concord/blob/main/docs/compatibility.md), [wg(8)](https://man7.org/linux/man-pages/man8/wg.8.html).

Every feature must earn its place. Document the user problem, a smaller alternative and a regression test. CI uses synthetic files only.

Regression fixtures in examples/fixtures are public dummy data. wg-easy-v4
and dual use SHA-256 of the three YAML outputs from the v0.2.2 Git tag,
stored in tests/v022.json. Split profiles exercise equivalent routes.
gap and custom-table must fail. Review any baseline change manually.
