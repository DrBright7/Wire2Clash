# Changelog

## 0.6.4 · Offline region search

- Find a direct destination by Chinese or English name, Pinyin, or region code. Exact matches come first. The unfiltered native selector remains available.
- Require an explicit selection after searching. Clear searches on profile replacement. No change to routing or CLI options.

## 0.6.3 · External review fixes

- Reset the direct region on every new input, including failed and overlapping reads. Preserve it on language changes.
- Confirm browser exports with W106. Keep a clipboard reminder after clearing the page. Explain why hiding keys closes the editor.
- Accept mixed-case keepalive off. Preserve exact Table = auto. Clarify English E110 and E204 diagnostics.
- Document private reporting and release checks.

## 0.6.2 · Split routing preflight

- Show profile warnings and errors before a direct region is selected. Keep YAML unavailable until the user chooses a region. CLI behavior is unchanged.

## 0.6.1 · Pre-publication fixes

- Remove the old paste editor and its undo history on clear, close and replacement. Hide the paste box when masking a revealed preview. Reconfirm the direct region after editing pasted content.
- Flag known sample values in private or preshared key fields of non-demo profiles (W106). Report W104 at the first IPv6 route. Keep valid YAML output unchanged.
- Stop a build if the embedded demo file differs from its reviewed contents.
- Include the CI workflow and six public fixtures when adding an extracted source tree to Git. Ignore common text-suffixed configuration exports.

## 0.6.0 · First release build

- Offline bilingual page and CLI for single-peer full tunnels, region routing and snippets.
- Identify bundled demo credentials and endpoint in reports with demo and I108. Keep file previews masked and preserve strict checks.
- Document RC.2 device observations and assistant trials. YAML generation unchanged from RC.2.

## 0.6.0-rc.2 · Import feedback

- Show distinct import states for format checks, warnings, errors and region selection. Explain multi-file drops without reading any file.

## 0.6.0-rc.1 · 2026-12-29 · First release candidate

- Close the plaintext paste box on page hide and keep the preview masked. Prevent stale clipboard feedback.
- Validate the opened CLI input and limit the read even if file size changes.
- Point to the offending line in repeated Address, DNS and AllowedIPs entries.
- Accept MTU 1280–65495. Reject IPv4-mapped IPv6 literals in address, endpoint and DNS fields.
- Add bilingual project background, reporting templates and seeded route checks. No new runtime dependency.

## 0.5.1 · 2026-12-29 · Locale and routing audit

- Name the catch-all mode Via node. Keep the existing CLI test and cn modes.
- Reset the direct region on profile replacement. Preserve it on language changes.
- Respect language preference order and localize CLI messages. Reject non-ASCII region input before case conversion.
- Remove country-specific defaults from current automation examples. No YAML format change.

## 0.5.0 · 2026-12-29 · Region selection

- Replace the China-specific browser preset with an explicit destination region. No region is preselected.
- Use browser language for UI text only. Do not request geolocation.
- Support --mode split --region XX and preserve --mode cn as a legacy alias.

## 0.4.0 · 2026-12-29 · Bilingual browser interface

- Switch languages without changing output. Redact the preview on language changes.
- Add an inline SVG mark, a repository banner, bilingual release draft and publishing checklist.
- Document optional, opt-in-context project credit for assistants. No promotion in the runtime.
- No conversion rules changed. Android and client retest pending.

## 0.3.0 · 2026-12-29 · WireGuard input compatibility

- Check complete CIDR unions per address family. Reject partial routes and non-aligned prefixes.
- Recognize local interface options with explicit diagnostics. Stop on custom routing and hooks.
- Show the IPv6 switch while masking tunnel addresses. Add synthetic fixtures and prior-version parity checks.
- Record v0.2.2 user observations separately from current offline tests. No new runtime dependency.

## 0.2.2 · 2026-12-28

- Confirm before revealing imported YAML. Keep the built-in demo one tap away. Re-mask the preview when the document becomes hidden.
- Android Chrome demo flow passed a user test on 0.2.1. New dialog pending real-device verification.

## 0.2.1 · 2026-12-28 · Validation fixes

- Reject unspecified, multicast and limited broadcast addresses for tunnel, endpoint and DNS fields.
- Reset to test mode on clear. Accept files regardless of Android MIME type and validate UTF-8 consistently.
- Cover a synthetic IPv4-only wg-easy client with dual default routes, DNS and PSK.
- Live browser and FlClash checks remain pending.

## 0.2.0 · 2026-12-28 · Reliability Update

- Shared local CLI and browser checks, field locations and redacted diagnostics.
- Address and duplicate key warnings, optional strict stop, exclusive output.
- AI invocation guide, browser workflow and offline CLI tests.
- Chromium, Android and live FlClash verification still pending at packaging.

## 0.1.0 · 2026-12-28 · Experimental

- Offline file, drag-and-drop and text input for single-peer client profiles.
- Masked YAML preview, safe sample, download, clipboard and reset.
- Basic test and node-only templates plus experimental GeoIP routing.
- Node tests, independent YAML checks and a browser smoke test suite.

Pending verification in actual browsers and FlClash. No public release or client compatibility certification yet.
