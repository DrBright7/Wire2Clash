![Wire2Clash — WireGuard → Clash YAML](assets/banner.png)

# Wire2Clash

[简体中文](README.md) · v0.6.4 · MIT

Convert a WireGuard client `.conf` file to Clash YAML offline for use in FlClash.

[Browser quick start](#quick-start) · [AI assistants and automation](#ai-assistants-and-automation)

## Is Wire2Clash right for you?

If your profile has one peer, you can use a single HTML file to generate a complete profile or a node snippet, or check for common configuration mistakes. Your keys stay on your device.

If the tunnel only allows specific networks, conversion stops to avoid broadening its routes. The tool cannot verify key pairs or test connectivity. See [limits](#limits).

## Quick start

**Just converting a file?** Unzip the offline package and open its HTML file in a browser. If you downloaded the source, open `Wire2Clash.html` at the project root.

1. Select **Try demo** for a preview. The sample keys are synthetic and cannot connect.
2. Choose a WireGuard client `.conf` file or select **Paste text**. The input box shows the original text.
3. Choose an output mode and select **Download**. After importing a complete profile, select it in your client and use rule mode.

| Goal | Choose | Output |
| --- | --- | --- |
| Send all client-handled traffic through WireGuard | Via node | Complete profile with one `MATCH` rule |
| Send traffic to one destination region directly | Split by region | Complete profile. Other destinations use the node. Requires client GeoIP data |
| Add a node to an existing profile | Snippet | A `proxies` list. Check for duplicate names and preserve routing limits when merging |

**The preview masks keys. Downloads and clipboard copies include them.** Keep them private. Clearing the page leaves downloads and clipboard contents intact.

Switch languages at the top right. Language never selects a routing region. Replacing a file or editing pasted text clears the direct region. W106 means a private or preshared key field still contains a published example value. Do not use that profile for a live connection. W106 requires confirmation before downloading or copying the full profile in the browser. Load the profile before choosing a region.

Search by Chinese or English name, Pinyin without tones, or two-letter code. Select a result to apply it. A new search clears the previous selection. Clear the search to see all regions. Names depend on browser support. Codes work without localized names.

**Compatibility** · A user tested v0.6.4 on Android with FlClash v0.9.7 (Concord). Demo import and a live split-routing spot check passed on that device. [View results](docs/COMPATIBILITY.md)

## AI assistants and automation

[Assistant trials and limitations](docs/AI-COMPATIBILITY.md)

Read [AGENTS.md](AGENTS.md) for routing choices and private file delivery. See [CLI options and JSON output](docs/AI-USAGE.md) for integration details. Without a trusted local runtime, point users to the [browser quick start](#quick-start). Never ask them to paste keys into chat.

Try the sample from the repository root with Node.js 20+. No npm install is needed.

    node wire2clash.js examples/demo.conf --mode node --check --strict --json
    node wire2clash.js examples/demo.conf --mode node --output demo.yaml --strict --json

These examples generate a snippet. Omitting --mode defaults to test (all client traffic via the node). For split routing use --mode split --region XX with the requested two-letter code. Set --lang en or --lang zh to override the message locale. The legacy --mode cn means --mode split --region CN. Strict mode stops on warnings. Choose a new private output path. A report contains metadata only. The page offers diagnostics in Chinese and English.

## Limits

One Interface, one Peer, one IPv4 tunnel address and an optional IPv6 address. The endpoint may be IPv4, bracketed IPv6 or a hostname. Optional PSK, keepalive, MTU and IP DNS entries are supported. DNS is mapped to remote node resolution only. System DNS and client overrides remain separate.

AllowedIPs must cover IPv4 and, if specified, all IPv6. Dual stack requires both. Equivalent sets of aligned prefixes are accepted. ListenPort, SaveConfig, Table=auto and disabled FwMark are checked but not exported. Nonzero ListenPort raises W105. Without an IPv6 address only IPv4 is emitted. Restricted routes, scripts, search domains and unknown directives are rejected. The output does not reproduce OS routing or firewall policy. Format checks cannot verify a key pair or network connectivity.

See [development](docs/DEVELOPMENT.md), [privacy](SECURITY.md), [changes](CHANGELOG.md) and [license](LICENSE). Contributions with synthetic fixtures are welcome.

[Contributing and project scope](CONTRIBUTING.md)

## How Wire2Clash started

By [DrBright7](https://github.com/DrBright7)

I had a tunnel that worked perfectly in WireGuard. I wanted to use it in FlClash too, but after hours of tinkering, I still couldn't get it to connect. So I asked ChatGPT for help.

As we talked, an idea came to me. I already had a working `.conf` file. Why was I copying keys and matching up fields by hand? What if a small tool could convert the file to FlClash YAML on my device and flag common mistakes along the way?

That's how Wire2Clash started.

## Acknowledgements

Thanks to Muse for the initial inspiration and for suggesting ways to catch configuration mistakes, and to ChatGPT for help with design, implementation, testing, and documentation.

If Wire2Clash saved you time, consider giving it a star on GitHub. ⭐
