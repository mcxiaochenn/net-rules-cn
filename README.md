# Net Rules CN

![GitHub Downloads (all assets, all releases)](https://img.shields.io/github/downloads/mcxiaochenn/net-rules-cn/total?logo=github)
[![jsdelivr stats](https://data.jsdelivr.com/v1/package/gh/mcxiaochenn/net-rules-cn/badge?style=rounded)](https://www.jsdelivr.com/package/gh/mcxiaochenn/net-rules-cn)

面向中国大陆网络环境的多端分流规则、客户端配置模板与覆写脚本聚合仓库。

本项目由原 `clash-rules-cn` 与 `Clash_Override_Script_For_CN` 合并升级而来，自动从多个上游数据源拉取规则、去重清洗并剔除上游误分类条目，每日通过 GitHub Actions 自动构建并发布为多客户端兼容格式：

- **mihomo 内核规则集**：`.yaml`（`behavior: domain` / `ipcidr`）
- **通用 classical 文本规则集**：`.list`（供 MiSub / SubConverter / Surge 等下游消费）
- **Loon 原生规则集与自动配置**：`loon/*.lsr`、`loon/Loon_Auto_Select_Config.lcf`
- **GeoIP / ASN 数据库**：`Country.mmdb`、`Country-asn.mmdb`、`GeoLite2-ASN.mmdb`
- **开箱即用客户端配置模板**（已脱敏）：`configs/mihomo/Mihomo_Sample_Config.yaml`、`configs/loon/Loon_Sample_Config.lcf`
- **mihomo 覆写脚本**：`scripts/mihomo-cn-override.js`（及 CDN 镜像 `build/latest/`、`build/daily/`）

---

## 目录结构

```text
net-rules-cn/
├── cmd/
│   ├── builder/                   # 规则聚合构建工具
│   └── check/                     # 发布产物完整性与格式校验工具
├── internal/                      # 解析、合并、exclude 纠错、多格式输出与校验
├── sources.yaml                   # 上游数据源、输出规则与 exclude 误分类纠错清单
├── configs/                       # 开箱即用客户端示例配置（已脱敏）
│   ├── loon/Loon_Sample_Config.lcf
│   └── mihomo/Mihomo_Sample_Config.yaml
├── scripts/
│   └── mihomo-cn-override.js      # mihomo 覆写脚本源码
├── build/
│   ├── daily/                     # 覆写脚本每日构建产物（CDN）
│   └── latest/                    # 覆写脚本稳定版构建产物（CDN）
├── templates/loon/                # 可莉自动配置固定快照模板
└── docs/                          # 分流排查报告与维护说明
```

---

## 一、在线规则订阅地址（`rules` 分支）

构建产物每日自动推送到 `rules` 分支并同步发布 Release。国内访问优先推荐使用 jsDelivr CDN（`cdn.jsdelivr.net` 或 `fastly.jsdelivr.net`）：

- **CDN 前缀**：`https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@rules/`
- **Raw 前缀**：`https://raw.githubusercontent.com/mcxiaochenn/net-rules-cn/rules/`

### 1. 域名规则集（`.yaml` / `.list` / `loon/*.lsr`）

| 规则名 | 说明 | behavior（YAML） |
|--------|------|------------------|
| `direct-domain` | 中国大陆直连域名 | `domain` |
| `proxy-domain` | 需要代理的域名 | `domain` |
| `reject-domain` | 广告及恶意域名（已剔除国内正常服务误杀） | `domain` |
| `private-domain` | 私有网络专用域名 | `domain` |
| `apple-direct` | Apple 中国大陆可直连域名 | `domain` |
| `icloud-domain` | iCloud 域名列表 | `domain` |
| `gfwlist-domain` | GFWList 域名列表 | `domain` |
| `non-china-tld` | 非中国大陆常用顶级域名（适合黑名单模式） | `domain` |
| `common-software` | 国内常见软件直连域名 | `domain` |
| `ai-domain` | AI 服务相关域名（已剔除通用基础域名污染） | `domain` |

### 2. IP 规则集（`.yaml` / `.list` / `loon/*.lsr`）

| 规则名 | 说明 | behavior（YAML） |
|--------|------|------------------|
| `china-ip` | 中国大陆 IP 段 | `ipcidr` |
| `lan-reserved-ip` | 局域网与保留 IP 段 | `ipcidr` |
| `telegram-ip` | Telegram IP 段 | `ipcidr` |

### 3. Loon 专用组合规则与自动配置（`loon/` 目录）

前缀：`https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@rules/loon/`

- 组合规则：`telegram.lsr`、`tiktok.lsr`、`speedtest-international.lsr`、`lan.lsr`、`cn-region.lsr`
- 同名规则：以上全部 13 个规则集的 `.lsr` 版本
- 自动配置快照：`Loon_Auto_Select_Config.lcf`（源自可莉模板固定快照，仅替换规则与数据库 URL，遵循 [CC BY-NC-SA 4.0](templates/loon/LICENSE)）

### 4. GeoIP 与 ASN 数据库

| 文件 | 用途 | 地址 |
|------|------|------|
| `Country.mmdb` | GeoIP 国家库 | `https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@rules/Country.mmdb` |
| `GeoLite2-ASN.mmdb` | IP → ASN 查询库 | `https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@rules/GeoLite2-ASN.mmdb` |
| `Country-asn.mmdb` | 兼容保留（国家库） | `https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@rules/Country-asn.mmdb` |

> ⚠️ 按 `classical` 消费的下游（如 MiSub / SubConverter）请使用 `.list` 文件，不要将 `behavior: domain` 的 `.yaml` 当作 classical 使用。

---

## 二、客户端配置模板（已脱敏）

位于 [`configs/`](configs/) 目录，均已清除所有个人订阅链接、私有域名与 MitM 证书信息，替换为你自己的机场订阅即可使用：

- **Loon 完整示例配置**：[`configs/loon/Loon_Sample_Config.lcf`](configs/loon/Loon_Sample_Config.lcf)
  - CDN 地址：`https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@main/configs/loon/Loon_Sample_Config.lcf`
- **mihomo 完整示例配置**：[`configs/mihomo/Mihomo_Sample_Config.yaml`](configs/mihomo/Mihomo_Sample_Config.yaml)
  - CDN 地址：`https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@main/configs/mihomo/Mihomo_Sample_Config.yaml`

---

## 三、mihomo 覆写脚本

适用于 FlClash、Clash Verge Rev、Mihomo Party 等使用 mihomo 内核的客户端：

- **源码**：[`scripts/mihomo-cn-override.js`](scripts/mihomo-cn-override.js)
- **稳定版 CDN**：
  ```text
  https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@main/build/latest/mihomo-cn-override-latest.js
  ```
- **每日版 CDN**：
  ```text
  https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@main/build/daily/mihomo-cn-override-daily.js
  ```

### 主要特性

- 自动引用本仓库 `rules` 分支全套规则集与 GeoIP / ASN 数据库
- 14 个常用地区自动测速组 + `其它地区` + `固定节点` + `🌐 DNS 出口`（兼容 MiSub/MiHub）
- 地区正则采用字母边界匹配，避免 `Residential` / 印尼 / 新西兰等误分类，并过滤机场流量/到期/官网等提示节点
- Google Play / GMS / reCAPTCHA 前置代理兜底
- 正确的白名单/混合分流链路：`china-ip` 与 `GEOIP,CN` 置于 `proxy-domain`/`gfwlist-domain` 之后且不加 `no-resolve`，确保 `fake-ip` 模式下未收录的大陆域名也能通过国内 IP 精准直连

---

## 四、上游数据源与误分类纠错

本项目的规则数据聚合自以下开源上游，感谢所有作者的维护 🙏

| 上游仓库 | 用途 |
|----------|------|
| [17mon/china_ip_list](https://github.com/17mon/china_ip_list) | 中国大陆 IP 段 |
| [felixonmars/dnsmasq-china-list](https://github.com/felixonmars/dnsmasq-china-list) | 国内直连域名 |
| [v2fly/domain-list-community](https://github.com/v2fly/domain-list-community) | 分类域名（支持 `include:` 递归展开） |
| [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules) | 域名与 IP CIDR 规则集 |
| [Loyalsoldier/geoip](https://github.com/Loyalsoldier/geoip) | `Country.mmdb` 国家库 |
| [P3TERX/GeoLite.mmdb](https://github.com/P3TERX/GeoLite.mmdb) | `GeoLite2-ASN.mmdb` ASN 数据库 |
| [blackmatrix7/ios_rule_script](https://github.com/blackmatrix7/ios_rule_script) | 补充直连/代理/广告/流媒体/Loon 规则 |
| [gfwlist/gfwlist](https://github.com/gfwlist/gfwlist) | GFW 域名列表 |
| [privacy-protection-tools/anti-AD](https://github.com/privacy-protection-tools/anti-AD) | 广告域名拦截列表 |
| [dler-io/Rules](https://github.com/dler-io/Rules)、[SukkaW/Surge](https://github.com/SukkaW/Surge)、[ConnersHua/RuleGo](https://github.com/ConnersHua/RuleGo) | AI 服务域名 |

上游误分类条目统一在 [`sources.yaml`](sources.yaml) 的 `exclude` 中声明并注明原因；近期大陆分流排查与上游问题定位详见 [`docs/cn-routing-audit.md`](docs/cn-routing-audit.md)。

---

## 本地构建与校验

```bash
go test ./...
go vet ./...
go build -o builder ./cmd/builder
./builder
go run ./cmd/check
node --check scripts/mihomo-cn-override.js
```

## 许可证

- 规则构建器与仓库主体代码：[AGPL-3.0](LICENSE)
- `scripts/mihomo-cn-override.js`：MIT © [辰渊尘(ChenDusk)](https://blog.mcxiaochen.top)
- `templates/loon/` 可莉配置快照及修改版：[CC BY-NC-SA 4.0](templates/loon/LICENSE)
