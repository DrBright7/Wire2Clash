# 首次公开发布清单 / First public release

本地首发包版本为 v0.6.4。本清单不创建标签，也不发布文件。

**Wire2Clash**
Offline WireGuard to Clash YAML converter with a bilingual browser UI, configuration checks and a Node.js CLI.

Suggested topics: wireguard, clash, flclash, mihomo, yaml, offline, cli

## 源码包初次入库 / Importing a source archive

解压到空目录，使用含 README.md 的目录作为仓库根目录。保留 .github 和 .gitignore，核对暂存清单中包含 .github/workflows/test.yml 和 examples/fixtures/ 下的六个虚构样本。不要把实际配置、生成的 YAML 或发布压缩包放进公开源码目录。

Start with a clean directory. Use the folder containing README.md as the repository root. Check the staged file list for the workflow and all six synthetic fixtures. Never include personal profiles or generated YAML. Review the first hosted CI run before announcing the release.

## 复核 / Review

- [ ] 审查转换、异常输入、文件写入、日志和密钥处理。Review the converter, malformed inputs, file handling and privacy.
- [ ] 确认维护者、授权和发布范围。检查计划公开的文件与提交历史。Check ownership, license, files and any history that will be made public.
- [ ] 按[开发说明](DEVELOPMENT.md)完成测试。Run the full suite, including Chromium.
- [ ] 用最新离线包在手机上复测。将版本和实际结果记入[兼容性记录](COMPATIBILITY.md)。Retest the release candidate on a device. Record only observed results.
- [ ] 如使用截图，请只展示内置示例。Use the built-in demo for screenshots.

- [ ] 启用 GitHub 私密漏洞报告，从普通访客账户确认 SECURITY.md 中的入口可用。Enable private vulnerability reporting and verify the form as a non-maintainer.
- [ ] 确认离线 ZIP 含 Wire2Clash.html 和完整 LICENSE。Verify both files in the offline ZIP.

## 打包与发布 / Package and publish

- [ ] 确定版本后同步源码、网页、README、CLI 示例和更新日志。重新构建并从干净目录复测。Align version strings, rebuild and retest from a clean directory.
- [ ] 核对[双语发布公告](FIRST-RELEASE.md)，确保下载名与附件相符。Check draft and filenames.
- [ ] 经项目负责人确认后，在审核过的提交上创建首发标签，上传离线 ZIP、源码 ZIP 和对应 SHA-256 校验文件。Publish only after owner approval.
- [ ] 从公开页面回下载，验证校验值和文档链接。Verify public downloads and links. Use a verified project URL for any optional credit.

The repository banner was generated with AI for this project. The offline page embeds the SVG mark locally.

## 发布后 / After launch

- [ ] 确认新建 Issue 时可选「问题反馈」和「功能建议」。Check both issue templates.
- [ ] 启用 Discussions，在 General 发布并置顶下方双语帖。Enable Discussions and pin the bilingual post below in General.

### 感谢使用 Wire2Clash / Thanks for using Wire2Clash

当初我只想把一条能用的 WireGuard 隧道搬到 FlClash 里，结果折腾了几个小时。感谢您的使用，希望这个小工具帮您省了些时间。

I spent hours trying to get a working WireGuard tunnel into FlClash. Thanks for using Wire2Clash. I hope it saved you some time.

遇到问题或有功能建议，请到 Issues。这里是公开讨论区，请勿贴出配置、密钥、服务器地址、二维码或截图。

For bugs or feature requests, please use Issues. This discussion is public. Keep profiles, keys, endpoints, QR codes and screenshots private.
