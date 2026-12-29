# Wire2Clash · 首次公开发布 / Initial public release

**v0.6.4** · WireGuard → Clash YAML

- `Wire2Clash-v0.6.4-offline.zip` · 离线网页 / Offline HTML
- `Wire2Clash-v0.6.4-source.zip` · 源码、CLI 和测试 / Source, CLI and tests
- `SHA256SUMS-v0.6.4.txt` · 校验值 / Checksums

## 简体中文

Wire2Clash 将单个 WireGuard 客户端配置转换为 Clash YAML。可以在浏览器中离线使用，也可以通过 Node.js 命令行调用。

- 日常使用请选择文件名以 `-offline.zip` 结尾的压缩包。解压后在浏览器中打开 HTML，点「试用示例」即可体验。
- 需要命令行、源码或测试样本时，请下载完整项目包。
- 支持单 Peer、含 IPv4 地址的全隧道配置，可附带 IPv6 地址。按地区分流时，直连范围由你选择的目标地区和客户端的 GeoIP 数据决定。

请不要把公开示例密钥用于实际隧道。示例仅供导入测试，无法实际联网。格式检查不能确认连接成功。导出的 YAML 含密钥，请妥善保管。反馈问题时仅使用虚构配置。

## English

Wire2Clash converts a WireGuard client profile to Clash YAML. Run the offline page in your browser or use the Node.js CLI.

- For the browser version, download the archive ending in `-offline.zip`. Extract it, open the HTML file and select **Try demo**.
- For the CLI, source code or test fixtures, download the full project archive.
- Use a single-peer full-tunnel profile with IPv4 and optional IPv6. Regional routing depends on your choice of destination region and your client's GeoIP data.

Never reuse the published demo keys. The demo cannot connect. Validation checks the profile format. Live connectivity requires a client test. Exported YAML contains keys. Keep it private and use synthetic examples in reports.
