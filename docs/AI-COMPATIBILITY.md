# AI 助手调用记录 / Assistant compatibility

## 测试范围

三位助手分别收到 v0.6.0-rc.2 源码包和虚构样本，共 12 次任务。首轮为标准转换，第二轮每位助手使用三个独立任务。记录依据为用户提供的回复和交付文件。各助手是否实际执行了每条命令，无法仅凭输出独立确认。

| 任务 | 观察结果 |
| --- | --- |
| 标准转换，CN 直连 | 3 份文件均与参考输出逐字节一致 |
| IPv6 默认路由但无 IPv6 隧道地址 | 3 位均指出 W104，暂停交付并要求确认 |
| 仅允许一个私网网段 | 3 位均指出 E107，未交付扩大路由范围的配置 |
| 直连地区未指定 | 3 位均先询问，指定 FR 后，3 份文件均与参考输出逐字节一致 |

最后一项中，只有一位明确说明示例无法建立真实连接，另两位只说没有测试连接。六份交付物中两份收到时带有 .yaml.txt 双扩展名，无法确认在哪个环节添加。

v0.6.0 因此在报告中增加 demo 标记和 I108 提示，更新[交付指引](AI-USAGE.md)。已回归检查 CLI 的输出，尚未在外部助手上重做新版盲测。一次测试环境自报使用 Node.js 18，不足以确认完整兼容，项目仍要求 Node.js 20+。

## Scope and limitations

Three assistants received the RC.2 source archive, with four synthetic tasks per assistant. All six delivered files matched the CLI reference byte for byte. All three paused for W104, stopped on E107 and asked for a missing direct region. Only one explicitly said that the FR demo could not connect. Two incoming filenames ended in .yaml.txt. The source of this suffix is unknown.

The observations cover supplied archives, reported responses and returned files. They do not establish independent repository discovery, actual command execution, live connectivity or compatibility with other assistants. The v0.6.0 reporting changes have local regression coverage. The external trials have not been repeated on the final build.

## 复核 / Reproduce

使用 examples/demo.conf，按[调用指引](AI-USAGE.md)先校验再导出。Use split mode with CN or FR and compare the file's SHA-256 to the reference below. For W104 append an IPv6 default route to the sample's AllowedIPs without an IPv6 address. For E107 use only 10.0.0.0/8. Use synthetic data only.

| Region | Bytes | SHA-256 |
| --- | ---: | --- |
| CN | 444 | `47200a440671c1110603e03152df2edc7e9466da89355a67b4404a5ff2bbffee` |
| FR | 444 | `979db647be8618b22b24a87bacb769bf4ed53890d8c5c7fa073daa55373c6c2a` |
