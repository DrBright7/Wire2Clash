# 贡献指南 / Contributing

**纵向做深，横向克制。** Wire2Clash 专注于把 WireGuard 客户端配置转换为 Clash YAML。

坚持六条原则：聚焦 WireGuard 到 Clash、衡量收益与维护成本、默认保护隐私、忠实保留用户意图、优先解决未满足的需求、尊重同行并独立实现。

每项功能都要说明收益。不要把开发者自己的语言、地区或使用习惯当成所有用户的默认选择。

优先修复标准 WireGuard 输入、Clash 系列内核兼容、错误诊断和隐私保护问题。新增输入形式应复用现有转换逻辑。WireGuard 衍生协议逐项评估。其他独立代理协议、服务器部署和管理、订阅管理均不在项目范围内。

提交功能提议时，请说明遇到的具体问题、更简单的可选方案，以及收益为何值得新增的文件体积、操作步骤、测试和长期维护成本。保留离线单文件和零运行时外部依赖。请勿以增加支持格式数量为目标。

提交修复时请提供虚构的复现配置、预期结果和回归测试。参阅[开发说明](docs/DEVELOPMENT.md)和[隐私说明](SECURITY.md)。兼容性报告请分别记录客户端版本、导入结果、握手或实际出口验证、分流结果。未测试项标为未验证。请勿提交真实配置、密钥、地址或二维码。

## Scope

Do not infer a routing preference from the developer’s own language, location or setup.

Protect privacy, preserve routing intent, prioritize unmet needs and respect other projects through independent implementation. Focus on WireGuard client profiles, Clash core compatibility, local diagnostics and privacy. Evaluate WireGuard variants individually. Other independent protocols, server administration and subscription management are outside scope.

Explain the concrete user problem, simpler alternatives, and why the benefit outweighs bundle size, complexity and maintenance cost. Preserve single-file offline use without external runtime dependencies. Include synthetic fixtures and regression tests. Distinguish conversion, import, connectivity and routing checks. Never submit credentials or live endpoints.
