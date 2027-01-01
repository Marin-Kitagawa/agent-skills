"use client";
import { useState } from "react";
import { CopyButton } from "./copy-button";
import { track } from "@/lib/analytics";
import { FLUTTER_PACKAGE, NSH_PACKAGE, PACKAGES, REPO, RUST_PACKAGE, SWIFT_REPO } from "@/lib/site";
import { cn } from "@/lib/utils";
import { scrollRow, useScrollRow } from "./kit/scroll-row";
import { Glide } from "./kit/glide";
import { sample, tab, tabArrows, tabLabel, tabLine, tabRow } from "./kit/styles";

type Id = "react" | "vue" | "svelte" | "react-native" | "swift" | "flutter" | "rust" | "nsh" | "nsh-rust" | "solid" | "mygo" | "nsgo" | "js" | "svg";

/** The Go modules' common path: github.com/kubai087/kubai-icons/packages. */
const GO_MODULE = `${REPO.replace(/^https:\/\//, "")}/packages`;

/** Where the icons run and what to install for each: web frameworks first, then plain web, then native platforms. */
const PKGS: { id: Id; label: string; cmd: string; shown?: string }[] = [
  { id: "react", label: "React", cmd: "npm i kubai-icons-react" },
  { id: "vue", label: "Vue", cmd: "npm i kubai-icons-vue" },
  { id: "svelte", label: "Svelte", cmd: "npm i kubai-icons-svelte" },
  { id: "solid", label: "Solid", cmd: "npm i kubai-icons-solid" },
  { id: "js", label: "JS", cmd: "npm i kubai-icons" },
  { id: "svg", label: "SVG", cmd: "npm i kubai-icons-static" },
  { id: "react-native", label: "React Native", cmd: `npm i ${PACKAGES.reactNative} react-native-svg` },
  { id: "swift", label: "SwiftUI", cmd: SWIFT_REPO, shown: SWIFT_REPO.replace(/^https:\/\//, "") },
  { id: "flutter", label: "Flutter", cmd: `flutter pub add ${FLUTTER_PACKAGE}` },
  { id: "rust", label: "Rust", cmd: `cargo add ${RUST_PACKAGE}` },
  { id: "nsh", label: "NSH (TSX)", cmd: `nsh add ${NSH_PACKAGE}` },
  { id: "nsh-rust", label: "NSH (Rust)", cmd: `cargo add ${NSH_PACKAGE}` },
  { id: "mygo", label: "MyGo", cmd: `go get ${GO_MODULE}/mygo/kubai` },
  { id: "nsgo", label: "NSGo", cmd: `go get ${GO_MODULE}/nsgo/kubai` },
];

export function InstallTabs() {
  const [cur, setCur] = useState(PKGS[0]);
  const { ref, style, arrows } = useScrollRow<HTMLDivElement>(tabArrows);
  return (
    // As wide as its tabs, narrower only when the page is, where the tabs scroll.
    <div className={cn("w-fit max-w-full overflow-hidden", sample)}>
      <div className="relative">
        {arrows}
        <div ref={ref} style={style} className={cn(tabRow, scrollRow)}>
          {PKGS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={cur.id === p.id}
              onClick={() => setCur(p)}
              className={tab}
            >
              <span className={tabLabel}>{p.label}</span>
            </button>
          ))}
          <Glide line selector="[aria-pressed=true] > span" className={tabLine} />
        </div>
      </div>
      {/* Left out of the width, so a long command is cut short rather than widening the box. The end padding centres the copy button under the arrow. */}
      <div className="flex items-center gap-2 py-1.5 pe-1 ps-4 contain-inline-size">
        <code key={cur.id} className="min-w-0 flex-1 truncate font-mono text-control">{cur.shown ?? cur.cmd}</code>
        <CopyButton text={cur.cmd} onCopy={() => track("install_copy", { pkg: cur.id })} />
      </div>
    </div>
  );
}
