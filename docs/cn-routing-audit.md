# 大陆分流流量排查与上游纠错报告

> 排查日期：2027-01-01  
> 数据来源：本机 FlClash（mihomo 内核）`usage.sqlite` 近两周历史流量统计（20,774 条记录）与 `sources.yaml` 上游逐源回溯。

## 一、核心结论

「大陆分流不干净」由 **5 个叠加因素** 共同导致，其中前 2 项影响最大：

1. **规则链 `china-ip` 与 `GEOIP,CN` 在 `fake-ip` 模式下错误附加了 `,no-resolve`**（规则配置问题）
   - 在 `enhanced-mode: fake-ip` 下，客户端发起域名连接时内核只拿到域名和 Fake-IP，尚无真实目标 IP。
   - 由于 `RULE-SET,china-ip,全局直连,no-resolve` 与 `GEOIP,CN,全局直连,no-resolve` 均带 `no-resolve`，mihomo 会跳过 DNS 解析直接略过这两条 IP 规则。
   - 结果：凡是未显式收录在 `direct-domain.yaml` 中的国内网站（如 `xiangongyun.com` 仙宫云 20 MB、`autodl.art`、`bmclapi.178965.xyz`、`docs.mcsmanager.com`、`www.yjiasu.com` 等）全部落入 `MATCH,漏网之鱼` 走了代理。

2. **`reject-domain` 误杀正常国内服务 + 策略组「广告过滤」曾切为「节点选择」**（上游：`blackmatrix7/ios_rule_script`、`anti-AD`、`Loyalsoldier/clash-rules`）
   - 流量统计显示 **753 个域名 / 1.38 GB** 流量在命中 `reject-domain` 后因「广告过滤」指向「节点选择」而走了海外代理。
   - 其中 **`ios_rule_reject`**（`blackmatrix7/ios_rule_script` 的 `Clash/Advertising/Advertising.list`）存在严重误杀，直接收录了整站后缀 `DOMAIN-SUFFIX,juejin.cn` 和 `DOMAIN-SUFFIX,juejin.im`，导致掘金（`lf-web-assets.juejin.cn`、`api.juejin.cn`）被拦截或劫持。
   - 同时 `anti_ad` / `ios_rule_reject` / `loyalsoldier_reject` 将微信小程序与国内云控制台基础域名（`wxa.wxs.qq.com`、`wximg.wxs.qq.com`、`badjs.weixinbridge.com`、`log.aliyuncs.com`、`sensors.cloud.tencent.com`）归入广告列表。

3. **`non-china-tld` 放在 `GEOIP,CN` 之前误伤非 `.cn` 后缀国内服务**（规则顺序问题）
   - 诸如 BMCLAPI 镜像站（`bmclapi*.mcsw.io`、`bmclapi*.sakura.sld.tw`，合计约 60 MB）等使用 `.io`/`.tw`/`.dev`/`.ai`/`.app` 后缀的国内服务，被 `non-china-tld` 提前劫持至代理。
   - 在白名单/混合模式下，`MATCH,漏网之鱼` 本身就会将未匹配的海外流量导向代理，无需在 `GEOIP,CN` 前叠加 `non-china-tld`。

4. **`ai-domain` 被上游污染，大量非 AI 通用基础域名被分流至 AI 组**（上游：`dler-io/Rules`、`blackmatrix7` Copilot、`ConnersHua/RuleGo`）
   - `ai_dler`（`dler-io/Rules`）收录了 `api.github.com`（479 MB）、`login.live.com`、`js.stripe.com`、`fonts.gstatic.com`、`default.exp-tas.com`、`challenges.cloudflare.com`。
   - `ai_copilot`（`blackmatrix7/ios_rule_script`）收录了 `www.bing.com`（83 MB）、`in.appcenter.ms`（90 MB）、`api.msn.com`、`challenges.cloudflare.com`。
   - `ai_connershua` 收录了 `www.bing.com`。

5. **`direct-domain` 被上游混入部分海外/GFW 域名**（上游：`blackmatrix7/ios_rule_script` Direct、`dnsmasq-china-list`、`Loyalsoldier/clash-rules`）
   - `ios_rule_direct` 收录了 `cdn.jsdelivr.net`、`acg.rip`；
   - `dnsmasq_china` 与 `loyalsoldier_direct` 收录了 `lovart.ai`、`futunn.com`、`moomoo.com`（同时位于 GFWList）。

## 二、已落地的修复措施

1. **`sources.yaml` 上游 `exclude` 纠错**：
   - `reject_domain`：剔除 `juejin.cn`、`juejin.im`、`wxa.wxs.qq.com`、`wximg.wxs.qq.com`、`badjs.weixinbridge.com`、`log.aliyuncs.com`、`sensors.cloud.tencent.com`。
   - `direct_domain` 与 `cn_region`：剔除 `cdn.jsdelivr.net`、`acg.rip`、`lovart.ai`、`futunn.com`、`moomoo.com`。
   - `ai_domain`：剔除 `api.github.com`、`www.bing.com`、`r.bing.com`、`challenges.cloudflare.com`、`login.live.com`、`js.stripe.com`、`fonts.gstatic.com`、`in.appcenter.ms`、`default.exp-tas.com`、`api.msn.com`。
2. **规则链优化**（已同步至 `scripts/mihomo-cn-override.js` 与 `configs/mihomo/Mihomo_Sample_Config.yaml`）：
   - 将 `RULE-SET,china-ip,全局直连` 移至 `proxy-domain` 与 `gfwlist-domain` 之后，并移除 `china-ip` 与 `GEOIP,CN` 上的 `,no-resolve`。
   - 白名单/混合规则链中停用 `non-china-tld`，仅保留给黑名单模式按需选用。
   - 修复 `geox-url.asn` 指向真正的 `GeoLite2-ASN.mmdb`（而非国家库 `Country-asn.mmdb`）。
3. **本机客户端建议**：
   - 在 FlClash 中将「广告过滤」策略组保持在 `DIRECT`（关闭）或 `REJECT`（拦截），避免长期置为「节点选择」导致所有国内埋点/广告域名绕行海外代理。
   - 将 FlClash 覆写脚本与订阅规则地址切换至新仓库 `mcxiaochenn/net-rules-cn`。
