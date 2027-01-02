// ============================================================================
// Net Rules CN — Mihomo Override Script
// 基于 mcxiaochenn/net-rules-cn 聚合规则集的覆写脚本
// 适用于 mihomo 内核客户端（FlClash / Clash Verge Rev / Mihomo Party 等）
//
// 版本：v2027.01.02.01
// 规则来源：https://github.com/mcxiaochenn/net-rules-cn
// 作者：辰渊尘(ChenDusk) — https://blog.mcxiaochen.top
// ============================================================================

// ============================================================================
// ██     ██  用户自定义区域  ██     ██
// ============================================================================
//
// ▶ IP 地址格式说明（CIDR 表示法）：
//   - 单个 IP：  "192.168.1.1"        → 只匹配这一个地址
//   - IP 段：    "192.168.1.0/24"     → 匹配 192.168.1.0 ~ 192.168.1.255（共 256 个）
//   - 大段：     "10.0.0.0/8"         → 匹配 10.0.0.0 ~ 10.255.255.255
//   - 中等段：   "172.16.0.0/12"      → 匹配 172.16.0.0 ~ 172.31.255.255
//
// ▶ 域名格式说明：
//   - "example.com"   → 匹配 example.com 及所有子域名（如 a.example.com）
//   - "+.example.com" → 同上（前缀会自动忽略）
// ============================================================================

// 需要直连的 IP 地址（CIDR 格式）
const directIPs = [
  // ---- 局域网地址 ----
  "192.168.1.0/24",          // 常见路由器局域网段
  "192.168.0.0/16",          // 所有 192.168.x.x 地址

  // ---- Tailscale 虚拟网络 ----
  "100.64.0.0/10",           // Tailscale 默认 IP 段

  // ---- 其他常见内网段 ----
  "10.0.0.0/8",              // A 类私有地址（WireGuard、Docker 等常用）
  "172.16.0.0/12",           // B 类私有地址

  // ---- 在下面添加你的自定义 IP ----
  // "100.100.100.100",
];

// 需要直连的域名
const directDomains = [
  // ---- 常见内网域名 ----
  "+.local",                 // mDNS 本地域名
  "+.lan",                   // 常见局域网域名后缀

  // ---- 在下面添加你的自定义域名 ----
  // "+.myservice.com",
];

// ============================================================================
// ██     ██  以下为脚本核心逻辑，普通用户无需修改  ██     ██
// ============================================================================

const RULES_CDN_BASE = "https://cdn.jsdelivr.net/gh/mcxiaochenn/net-rules-cn@rules";

// 规则集通用配置
const ruleProviderCommon = {
  "type": "http",
  "format": "yaml",
  "interval": 86400
};

// 规则集（来源：mcxiaochenn/net-rules-cn）
const ruleProviders = {
  "direct-domain": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/direct-domain.yaml`,
    "path": "./ruleset/direct-domain.yaml"
  },
  "proxy-domain": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/proxy-domain.yaml`,
    "path": "./ruleset/proxy-domain.yaml"
  },
  "reject-domain": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/reject-domain.yaml`,
    "path": "./ruleset/reject-domain.yaml"
  },
  "private-domain": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/private-domain.yaml`,
    "path": "./ruleset/private-domain.yaml"
  },
  "apple-direct": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/apple-direct.yaml`,
    "path": "./ruleset/apple-direct.yaml"
  },
  "icloud-domain": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/icloud-domain.yaml`,
    "path": "./ruleset/icloud-domain.yaml"
  },
  "gfwlist-domain": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/gfwlist-domain.yaml`,
    "path": "./ruleset/gfwlist-domain.yaml"
  },
  "non-china-tld": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/non-china-tld.yaml`,
    "path": "./ruleset/non-china-tld.yaml"
  },
  "common-software": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/common-software.yaml`,
    "path": "./ruleset/common-software.yaml"
  },
  "telegram-ip": {
    ...ruleProviderCommon,
    "behavior": "ipcidr",
    "url": `${RULES_CDN_BASE}/telegram-ip.yaml`,
    "path": "./ruleset/telegram-ip.yaml"
  },
  "lan-reserved-ip": {
    ...ruleProviderCommon,
    "behavior": "ipcidr",
    "url": `${RULES_CDN_BASE}/lan-reserved-ip.yaml`,
    "path": "./ruleset/lan-reserved-ip.yaml"
  },
  "china-ip": {
    ...ruleProviderCommon,
    "behavior": "ipcidr",
    "url": `${RULES_CDN_BASE}/china-ip.yaml`,
    "path": "./ruleset/china-ip.yaml"
  },
  "ai-domain": {
    ...ruleProviderCommon,
    "behavior": "domain",
    "url": `${RULES_CDN_BASE}/ai-domain.yaml`,
    "path": "./ruleset/ai-domain.yaml"
  }
};

// 代理组通用配置
const groupBaseOption = {
  "interval": 300,
  "timeout": 3000,
  "url": "https://www.gstatic.com/generate_204",
  "lazy": true,
  "max-failed-times": 3,
  "hidden": false
};

const ALL_NODE_EXCLUDE = "(?i)(?:直连|DIRECT|导航页|官网|流量|到期|剩余|订阅|网址|重置|公告|失联)";
const REGION_EXCLUDE = "(?i)(?:直连|DIRECT|导航页|官网|流量|到期|剩余|订阅|网址|重置|公告|失联|回国|校园|游戏|🎮|(?<![A-Za-z])GAME(?![A-Za-z]))";

// 强制走代理的 Google / Play / reCAPTCHA 核心域名（优先于广告过滤与直连规则，避免被 .cn 或误杀规则截胡）
const forceProxyDomains = [
  "googleapis.cn",
  "xn--ngstr-lra8j.com",
  "gvt1.com",
  "gvt2.com",
  "gvt3.com",
  "android.clients.google.com",
  "c.android.clients.google.com",
  "dl.google.com",
  "play.google.com",
  "play.googleapis.com",
  "play-fe.googleapis.com",
  "ggpht.com",
  "recaptcha.net",
  "recaptcha-cn.net",
  "gstatic.com",
];

// 路由规则
const rules = [
  // ===== 用户自定义直连规则 =====
  ...directDomains.map(domain => `DOMAIN-SUFFIX,${domain.replace(/^\+\./, "")},DIRECT`),
  ...directIPs.map(ip => `IP-CIDR,${ip},DIRECT,no-resolve`),

  // ===== Google / Play / reCAPTCHA 前置代理链路 =====
  ...forceProxyDomains.map(domain => `DOMAIN-SUFFIX,${domain},节点选择`),
  "DOMAIN-SUFFIX,gvt1-cn.com,全局直连",
  "DOMAIN-KEYWORD,mtalk.google.com,节点选择",

  // ===== 广告过滤 =====
  // 默认 DIRECT（关闭），可切为 REJECT 开启拦截。
  // 注意：若切换为「节点选择」，命中广告/埋点规则的国内域名也会改走代理。
  "RULE-SET,reject-domain,广告过滤",

  // ===== 特定服务分流 =====
  "RULE-SET,icloud-domain,苹果服务",
  "RULE-SET,apple-direct,苹果服务",
  "RULE-SET,ai-domain,AI",
  "RULE-SET,telegram-ip,电报消息,no-resolve",

  // ===== 明确直连（域名 & 局域网 IP） =====
  "RULE-SET,common-software,全局直连",
  "RULE-SET,private-domain,全局直连",
  "RULE-SET,direct-domain,全局直连",
  "RULE-SET,lan-reserved-ip,全局直连,no-resolve",

  // ===== 明确代理（优先于 IP 解析，避免被墙域名触发国内 DNS 解析） =====
  "RULE-SET,proxy-domain,节点选择",
  "RULE-SET,gfwlist-domain,节点选择",
  // 说明：不再在白名单兜底前启用 non-china-tld，避免使用 .io/.tw/.dev/.ai 等后缀的国内服务
  // （如 BMCLAPI 镜像站、国内云服务）在命中 china-ip / GEOIP,CN 之前被强行劫持到代理。

  // ===== 中国大陆 IP 兜底直连（不加 no-resolve，确保 fake-ip 模式下未收录国内域名也能按 IP 直连） =====
  "RULE-SET,china-ip,全局直连",
  "GEOIP,LAN,全局直连,no-resolve",
  "GEOIP,CN,全局直连",
  "MATCH,漏网之鱼"
];

// 地区自动测速组配置（采用字母边界防止 Residential/印尼/新西兰 等误匹配）
const regionGroups = [
  { name: "🇭🇰 香港", filter: "(?i)(?:香港|(?<![A-Za-z])HK(?![A-Za-z])|hong ?kong)" },
  { name: "🇯🇵 日本", filter: "(?i)(?:日本|东京|大阪|(?<![A-Za-z])JP(?![A-Za-z])|japan)" },
  { name: "🇺🇸 美国", filter: "(?i)(?:美国|(?<![A-Za-z])US(?![A-Za-z])|united ?states)" },
  { name: "🇰🇷 韩国", filter: "(?i)(?:韩国|首尔|(?<![A-Za-z])KR(?![A-Za-z])|korea)" },
  { name: "🇨🇳 台湾", filter: "(?i)(?:台湾|台北|(?<![A-Za-z])TW(?![A-Za-z])|taiwan)" },
  { name: "🇸🇬 新加坡", filter: "(?i)(?:新加坡|狮城|(?<![A-Za-z])SG(?![A-Za-z])|singapore)" },
  { name: "🇬🇧 英国", filter: "(?i)(?:英国|伦敦|(?<![A-Za-z])UK(?![A-Za-z])|united kingdom|great britain)" },
  { name: "🇩🇪 德国", filter: "(?i)(?:德国|法兰克福|(?<![A-Za-z])DE(?![A-Za-z])|germany)" },
  { name: "🇫🇷 法国", filter: "(?i)(?:法国|巴黎|(?<![A-Za-z])FR(?![A-Za-z])|france)" },
  { name: "🇮🇳 印度", filter: "(?i)(?:印度(?!尼西亚)|(?<![A-Za-z])IN(?![A-Za-z])|india)" },
  { name: "🇲🇴 澳门", filter: "(?i)(?:澳门|(?<![A-Za-z])MO(?![A-Za-z])|macau)" },
  { name: "🇲🇾 马来西亚", filter: "(?i)(?:马来|(?<![A-Za-z])MY(?![A-Za-z])|malaysia)" },
  { name: "🇳🇱 荷兰", filter: "(?i)(?:荷兰|(?<![A-Za-z])NL(?![A-Za-z])|netherlands)" },
  { name: "🇱🇹 立陶宛", filter: "(?i)(?:立陶宛|(?<![A-Za-z])LT(?![A-Za-z])|lithuania)" },
  {
    name: "其它地区",
    filter: "(?i)^(?!.*(?:香港|(?<![A-Za-z])HK(?![A-Za-z])|hong ?kong|日本|东京|大阪|(?<![A-Za-z])JP(?![A-Za-z])|japan|美国|(?<![A-Za-z])US(?![A-Za-z])|united ?states|韩国|首尔|(?<![A-Za-z])KR(?![A-Za-z])|korea|台湾|台北|(?<![A-Za-z])TW(?![A-Za-z])|taiwan|新加坡|狮城|(?<![A-Za-z])SG(?![A-Za-z])|singapore|英国|伦敦|(?<![A-Za-z])UK(?![A-Za-z])|united kingdom|great britain|德国|法兰克福|(?<![A-Za-z])DE(?![A-Za-z])|germany|法国|巴黎|(?<![A-Za-z])FR(?![A-Za-z])|france|印度(?!尼西亚)|(?<![A-Za-z])IN(?![A-Za-z])|india|澳门|(?<![A-Za-z])MO(?![A-Za-z])|macau|马来|(?<![A-Za-z])MY(?![A-Za-z])|malaysia|荷兰|(?<![A-Za-z])NL(?![A-Za-z])|netherlands|立陶宛|(?<![A-Za-z])LT(?![A-Za-z])|lithuania)).*"
  }
];

// 程序入口
function main(config) {
  const proxyCount = config?.proxies?.length ?? 0;
  const proxyProviderCount =
    typeof config?.["proxy-providers"] === "object" ? Object.keys(config["proxy-providers"]).length : 0;

  if (proxyCount === 0 && proxyProviderCount === 0) {
    throw new Error("配置文件中未找到任何代理");
  }

  // 覆盖代理组
  config["proxy-groups"] = [
    // 主选择组
    {
      ...groupBaseOption,
      "name": "节点选择",
      "type": "select",
      "proxies": [
        ...regionGroups.map(g => g.name),
        "固定节点",
        "全部节点",
        "DIRECT"
      ],
    },
    // 服务分组
    {
      ...groupBaseOption,
      "name": "AI",
      "type": "select",
      "proxies": ["🇺🇸 美国", "🇭🇰 香港", "🇯🇵 日本", "🇸🇬 新加坡", "节点选择", "固定节点", "DIRECT"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/chatgpt.svg"
    },
    {
      ...groupBaseOption,
      "name": "电报消息",
      "type": "select",
      "proxies": ["节点选择", "DIRECT"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/telegram.svg"
    },
    {
      ...groupBaseOption,
      "name": "苹果服务",
      "type": "select",
      "proxies": ["DIRECT", "节点选择"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/apple.svg"
    },
    {
      ...groupBaseOption,
      "name": "广告过滤",
      "type": "select",
      "proxies": ["DIRECT", "REJECT", "节点选择"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/bug.svg"
    },
    {
      ...groupBaseOption,
      "name": "全局直连",
      "type": "select",
      "proxies": ["DIRECT", "节点选择"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/link.svg"
    },
    {
      ...groupBaseOption,
      "name": "漏网之鱼",
      "type": "select",
      "proxies": ["节点选择", "DIRECT"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/fish.svg"
    },
    {
      ...groupBaseOption,
      "name": "固定节点",
      "type": "select",
      "include-all": true,
      "exclude-filter": ALL_NODE_EXCLUDE,
      "empty-fallback": "DIRECT",
    },
    // 地区自动测速组（隐藏）
    ...regionGroups.map(g => ({
      ...groupBaseOption,
      "name": g.name,
      "type": "url-test",
      "tolerance": 100,
      "include-all": true,
      "exclude-filter": REGION_EXCLUDE,
      "filter": g.filter,
      "hidden": true,
      "empty-fallback": "DIRECT",
    })),
    {
      ...groupBaseOption,
      "name": "全部节点",
      "type": "url-test",
      "tolerance": 100,
      "include-all": true,
      "exclude-filter": ALL_NODE_EXCLUDE,
      "hidden": true,
      "empty-fallback": "DIRECT",
    },
    // DNS 专用出口（隐藏）：兼容 MiSub / MiHub 等订阅生成的 `#🌐 DNS 出口` 引用
    {
      ...groupBaseOption,
      "name": "🌐 DNS 出口",
      "type": "url-test",
      "tolerance": 100,
      "include-all": true,
      "exclude-filter": ALL_NODE_EXCLUDE,
      "hidden": true,
      "empty-fallback": "DIRECT",
    },
  ];

  // 覆盖 GeoIP / ASN 数据源（统一使用 net-rules-cn）
  config["geox-url"] = {
    "geoip": `${RULES_CDN_BASE}/Country.mmdb`,
    "mmdb": `${RULES_CDN_BASE}/Country.mmdb`,
    "asn": `${RULES_CDN_BASE}/GeoLite2-ASN.mmdb`
  };

  // 覆盖规则集和规则
  config["rule-providers"] = ruleProviders;
  config["rules"] = rules;

  return config;
}
