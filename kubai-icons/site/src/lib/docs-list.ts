// The docs pages in the order of their nav. Free of React, so the server reads it too, for the search text.
export const DOCS = [
  { group: "Get started", zh: "入门", items: [
    { href: "/docs/", label: "Introduction", zh: "简介" },
  ] },
  { group: "Packages", zh: "软件包", items: [
    { href: "/docs/react/", label: "React", zh: "React" },
    { href: "/docs/vue/", label: "Vue", zh: "Vue" },
    { href: "/docs/svelte/", label: "Svelte", zh: "Svelte" },
    { href: "/docs/solid/", label: "Solid", zh: "Solid" },
    { href: "/docs/javascript/", label: "JavaScript", zh: "JavaScript" },
    { href: "/docs/static/", label: "Static SVG", zh: "静态 SVG" },
    { href: "/docs/react-native/", label: "React Native", zh: "React Native" },
    { href: "/docs/swift/", label: "Swift", zh: "Swift" },
    { href: "/docs/flutter/", label: "Flutter", zh: "Flutter" },
    { href: "/docs/rust/", label: "Rust", zh: "Rust" },
    { href: "/docs/nsh/", label: "NSH", zh: "NSH" },
    { href: "/docs/mygo/", label: "MyGo", zh: "MyGo" },
    { href: "/docs/nsgo/", label: "NSGo", zh: "NSGo" },
    { href: "/docs/community/", label: "Community packages", zh: "社区软件包" },
  ] },
  { group: "Guides", zh: "指南", items: [
    { href: "/docs/customize/", label: "Customization", zh: "自定义" },
    { href: "/docs/performance/", label: "Performance", zh: "性能" },
    { href: "/docs/accessibility/", label: "Accessibility", zh: "无障碍" },
  ] },
  { group: "Contribute", zh: "参与贡献", items: [
    { href: "/docs/design/", label: "Design language", zh: "设计语言" },
    { href: "/docs/contributing/", label: "Contributing", zh: "贡献指南" },
    { href: "/skill/", label: "Kubai Icons skill", zh: "Kubai Icons Skill" },
  ] },
  { group: "Legal", zh: "法律信息", items: [
    { href: "/docs/analytics/", label: "Privacy", zh: "隐私" },
    { href: "/license/", label: "License", zh: "许可证" },
  ] },
];

/** "Solid" is also a translated icon style, but the framework name is invariant. */
export function docLabel({ label, zh }: { label: string; zh: string }, tr: (en: string, zh: string) => string) {
  return label === "Solid" ? label : tr(label, zh);
}
