# 兼容性与测试记录 / Compatibility

## v0.6.4 · Android · 2026-12-29

用户反馈，单台设备。Chrome 159.0.8154.112，FlClash v0.9.7 正式版（Concord，内核版本号未知）。

- 离线页地区搜索通过。内置示例选择 FR 后导入，客户端显示 1 个代理、2 条规则。示例只验证导入。
- 用户确认真实配置按 CN 目标 IP 直连、其余走节点的规则模式测试符合预期。抽测的两个站点分别显示本地和远端出口。
- 未独立检查握手、DNS 或 IPv6 路径。没有长期稳定性或其他客户端的结论。

One user reported successful offline region search, FR demo import (one proxy and two rules), and the expected local and remote exits in a two-site CN split-routing check with a real profile. No independent handshake, DNS, IPv6 or long-term reliability verification.

## 设备记录

| 版本与环境 | 观察 | 未确认 |
| --- | --- | --- |
| v0.2.1，Android Chrome | 用户试用了内置示例、模式切换、预览和下载，反馈正常 | 其他浏览器 |
| v0.2.2，Android Chrome | 用户导入真实单 Peer 配置，预览出现预期 W104，生成并下载 YAML | 隐私弹窗在真实输入上的行为未单独确认 |
| v0.2.2，FlClash v0.9.7，规则模式 | 基础模式导入后显示 1 个代理、1 条规则。用户确认可联网，出口符合预期 | 未获取独立握手日志 |
| 同一客户端，国内直连 | 1 个代理、2 条规则。同一浏览器中，两个检测站点分别显示本地和远端出口 | 样本只覆盖这两个站点。流式消息有延迟和集中加载反馈，原因未定 |
| v0.3.0 | 合成样本测试、模拟界面测试、YAML 回读及旧版输出比对 | 尚未在真实浏览器和客户端复测 |

v0.4.0 新增中英文切换，已做模拟界面测试，尚未完成 Android Chrome 和 FlClash 真机复测。

These are user observations on one setup. No real endpoint, private profile or screenshot is stored here. The two-site result does not establish universal routing or long-term reliability.

## 输入处理

- 仅接受一个客户端和一个 Peer，要求有 IPv4 隧道地址。按地址族分别合并 CIDR 区间。各段须对齐网络边界，允许顺序打乱、重复或重叠，不能有缺口。IPv6 路由一旦出现也须完整。双栈地址必须同时覆盖两族。缺少 IPv6 地址而有完整 IPv6 路由时按 W104 生成 IPv4 节点。
- 例如 0.0.0.0/1 加 128.0.0.0/1 可覆盖 IPv4；::/1 加 8000::/1 可覆盖 IPv6。仅有其中一段时拒绝生成。
- ListenPort 是本地监听端口。非零值会触发 W105，普通模式不继承固定端口，严格模式停止。Endpoint 中的对端端口保持不变。
- 接受 SaveConfig 的 true 或 false、Table 的 auto、FwMark 的 off 或零值（0、0x0）。这些本机选项不会写入 YAML。自定义标记、禁用或自定义路由表、脚本以及未知字段会阻止转换。
- 参考 [wg(8)](https://man7.org/linux/man-pages/man8/wg.8.html) 和 [wg-quick(8)](https://man7.org/linux/man-pages/man8/wg-quick.8.html)。

## 暂缓的输入方式

- 分享链接。已查到 [WireGuard URL 提案](https://github.com/XTLS/Xray-core/issues/5320)。仅凭提案无法确认各客户端编码和字段含义一致。后续需要明确支持的导出器、版本及虚构样本。不能将分享链接当作网址打开或写入日志。
- 二维码。[BarcodeDetector](https://developer.mozilla.org/en-US/docs/Web/API/BarcodeDetector) 的可用性取决于浏览器和安全上下文。当前没有验证 Android 本地文件打开方式下的识别能力。保留离线文件和粘贴路径，不接入在线解码服务。

## v0.5.0 · Split by region

直连地区指目标 IP 的 GeoIP 归属，和界面语言、用户国籍、节点所在地区无关。支持选择一个 ISO 3166-1 两字母代码，地区名由浏览器本地显示。代码清单来自系统 iso-codes 的 iso_3166-1.json。老浏览器缺少地区名称支持时只显示代码。GeoIP 命中效果取决于客户端数据。网页与命令行输出已用虚构数据检查，未完成此版本的真机复测。

The direct region applies to destination IPs only. No location lookup is performed. Each client supplies its own GeoIP data. UI simulation covers all 249 ISO codes, not live connections in those regions.

## v0.5.1 · Locale and routing

UI labels and message language are independent of routing. Replacing a loaded file clears the direct region. The UI offers Chinese and English. A browser without region names can fall back to codes. CLI defaults to the existing test mode for compatibility. A generated profile does not activate a device VPN. Full profiles require rule mode. No current-version real-device tests have been recorded.

## v0.6.0-rc.1 · 候选版验收 / Release candidate

- [Mihomo WireGuard](https://wiki.metacubex.one/en/config/proxies/wg/) 列出的单 Peer 地址、密钥、端口、保活、MTU 和远端 DNS 字段用于核对输出。工具仅转换全覆盖的 AllowedIPs，不依赖顶层 allowed-ips 强制执行分网段限制。
- [Concord 兼容性说明](https://github.com/concord-net/concord/blob/main/docs/compatibility.md) 对 WireGuard 的 MTU 范围和远端 DNS 有限制。本版仅接受 1280–65495 的显式 MTU，超范围报 E103，不自动调整。DNS 仅接受符合隧道地址族的 IP。隧道地址、端点和 DNS 不接收 IPv4 映射形式的 IPv6 字面量。
- Linux、Node.js 24 和离线 Chromium 158，使用虚构配置。96 项 Node 测试，28 次 YAML 回读，249 个地区代码的规则回读，1000 组自动生成的完整与缺口路由样本。浏览器视口宽度为 360、390 和 1280 CSS 像素。隐藏事件由脚本模拟。
- 待真机验证。Android Chrome 中导入文件，确认预览遮挡和显示确认。FlClash 规则模式下分别导入全部走节点和按地区分流配置，核对代理数、规则数及两个目标的实际出口。仅记录结果，不提交地址、密钥或配置。

The candidate was checked against documentation and synthetic inputs. No native Mihomo or Concord runtime, Android app switch, live tunnel, GeoIP database or device routing was tested for this build. MTU must be 1280–65495 when set. IPv4-mapped IPv6 literals are unsupported in tunnel addresses, endpoints and DNS.

### Android follow-up

v0.6.0-rc.1 用户报告第一阶段隐私检查通过，包含导入、遮挡、显示确认、切后台后重新遮挡及报告检查。未验证该版本的实际联网与分流。v0.6.0-rc.2 更新导入状态提示，后续手机实测见下文。

## v0.6.0 · 首发记录 / First release build

补充 RC.2 真机记录。用户在 Android 上使用 Chrome 转换真实单 Peer 配置，按地区分流选择 CN，在 FlClash v0.9.7 规则模式下报告 1 个代理、2 条规则。两个测试站点分别观察到预期直连与代理出口。消息收发仍有轻微延迟，原因未确认。没有独立握手日志，也未验证其他地区或长期稳定性。

正式版新增示例识别和交付提示。使用同一批虚构输入核对 CN 和 FR 结果，六份文件均与 RC.2 外部测试结果逐字节相同。[助手测试记录](AI-COMPATIBILITY.md)

RC.2 passed a user-reported Android import and two site checks for CN split routing in FlClash v0.9.7. Some delay remained. The final build has local tests only. No claim is made about other clients, regions or long-term stability.

## v0.6.1 · 发布前修补 / Pre-publication patch

本地 Chromium 回归覆盖连续替换粘贴内容、清空后撤销、重新遮挡和改动后重选地区。W104 指向第一条 IPv6 路由。非示例配置的私钥或预共享密钥字段匹配项目公开样本值时触发 W106。既有 CN、FR 样本的 YAML 字节保持不变。未单独进行本版 Android 联网和外部助手盲测。

Local Chromium checks cover replacing pasted input, undo after clear, masking and region reset. The prior Android and assistant observations apply to RC.2. Desktop testing cannot establish mobile keyboard or app-switch behavior.

## v0.6.3 · External review

读取失败后重新选区或上一个文件尚未读完时选区，再换文件都会清除地区。仅切换语言不会重置。已用离线 Chromium 和虚构样本验证两条路径，剪贴板写入采用模拟。未在本版重新验证 Android、FlClash 导入、握手、DNS 或实际出口。

PersistentKeepalive accepts off in any letter case. Only lowercase Table = auto is accepted because the Linux wg-quick routing code compares that value literally. A trailing dot on a hostname and an all-zero preshared key remain unsupported. See [wg parsing](https://git.zx2c4.com/wireguard-tools/tree/src/config.c) and [Linux wg-quick](https://git.zx2c4.com/wireguard-tools/tree/src/wg-quick/linux.bash).

### Android follow-up · v0.6.3

用户在 Android Chrome 159.0.8154.112 确认，按地区分流选择 FR 后重新载入内置示例，地区已重置，无法直接导出。仅覆盖示例重载。FlClash v0.9.7 关于页显示 Concord，具体内核版本未知。本项未测试导入和联网。
