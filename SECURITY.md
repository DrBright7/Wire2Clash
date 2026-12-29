# 隐私与反馈 / Privacy

工具不请求网络资源，不使用本地存储、Cookies 或遥测。打包文件的内容安全策略禁止网络连接，仅允许指定哈希的内联脚本。该策略无法保护被篡改的整个 HTML、浏览器扩展、输入法或系统剪贴板。优先使用文件导入。

导出文件包含明文私钥。请勿上传、公开提交或粘贴到在线检查站点。清空功能会重置界面及应用变量，无法保证设备内存被安全擦除，也不会清除下载文件或系统剪贴板。

反馈时请只使用 examples/demo.conf、版本号、复现步骤和脱敏错误。请勿提交真实 IP、私钥、预共享密钥、二维码或隧道文件。若真实密钥已公开，请撤销并换新。敏感漏洞请在 GitHub 仓库的 Security → Advisories → Report a vulnerability 私下报告。若入口不可用，请仅在 Issue 中请求维护者开启私密报告，不要公开漏洞细节。

The app has no network dependencies or persistent storage. Input text, clipboard and exported files may expose secrets. Clearing the UI cannot guarantee memory erasure. Never share live keys, endpoints or screenshots. Use synthetic examples in reports and use Security → Advisories → Report a vulnerability on GitHub. If unavailable, open an issue asking only to enable private reporting. Do not disclose details publicly.

导入或粘贴的配置需要确认后才会在 YAML 预览中显示原文。页面收到隐藏事件时重新遮挡预览。页面隐藏时也会收起并清空粘贴框，转换所需的数据仍保留在内存中。此功能无法阻止截屏，也不修改导出内容。

When the page receives a hidden visibility event, it masks the preview and closes and empties the paste box. The current input remains in memory for conversion. This cannot prevent screenshots. Use Clear profile when done.

清空或收起粘贴框时，页面会替换输入控件，避免通过旧控件的撤销记录恢复原文。收起仍保留转换结果，使用完毕请点清空。W106 仅检测项目已知示例值，不能判断其他密钥是否泄露。构建脚本在嵌入示例前检查已审核的内容摘要，不检查其他文件。请始终在干净目录构建。

Clearing or closing replaces the text editor to discard its undo history. Closing keeps the current conversion available. W106 only detects known project sample values. The build checks the bundled demo before embedding it. Review the rest of the tree separately.
