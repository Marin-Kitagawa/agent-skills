"use client";
import { useState } from "react";
import { CopyButton } from "./copy-button";
import { track } from "@/lib/analytics";
import { FLUTTER_PACKAGE, NSH_PACKAGE, REPO, RUST_PACKAGE, SWIFT_REPO } from "@/lib/site";
import { cn } from "@/lib/utils";
import { scrollRow, useScrollRow } from "./kit/scroll-row";
import { card } from "./kit/styles";
import { Glide } from "./kit/glide";

type Id = "react" | "vue" | "svelte" | "swift" | "flutter" | "rust" | "nsh" | "solid" | "mygo" | "nsgo" | "js" | "svg";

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
  { id: "swift", label: "SwiftUI", cmd: SWIFT_REPO, shown: SWIFT_REPO.replace(/^https:\/\//, "") },
  { id: "flutter", label: "Flutter", cmd: `flutter pub add ${FLUTTER_PACKAGE}` },
  { id: "rust", label: "Rust", cmd: `cargo add ${RUST_PACKAGE}` },
  { id: "nsh", label: "NSH", cmd: `nsh add ${NSH_PACKAGE}` },
  { id: "mygo", label: "MyGo", cmd: `go get ${GO_MODULE}/mygo/kubai` },
  { id: "nsgo", label: "NSGo", cmd: `go get ${GO_MODULE}/nsgo/kubai` },
];

export function InstallTabs() {
  const [cur, setCur] = useState(PKGS[0]);
  // Padded like the tabs, so the arrows centre on their labels.
  const { ref, style, arrows } = useScrollRow<HTMLDivElement>("bottom-px pt-2 pb-1.5 pointer-coarse:pt-4 pointer-coarse:pb-3");
  return (
    // As wide as its tabs, narrower only when the page is, where the tabs scroll.
    <div className={cn("w-fit max-w-full overflow-hidden", card)}>
      <div className="relative">
        {arrows}
        {/* The rule under the tabs is an inset shadow, not a border, so the underline can cover it without overflowing the row, which would let it scroll up and down. */}
        <div ref={ref} style={style} className={cn("relative isolate flex gap-0.5 px-1.5 pt-2 shadow-[inset_0_-1px_0_var(--color-border)]", scrollRow)}>
          {PKGS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={cur.id === p.id}
              onClick={() => setCur(p)}
              className={cn("group shrink-0 px-2 text-caption transition-colors pointer-coarse:pt-2", cur.id === p.id ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {/* The underline spans the label, not the button's padding. */}
              <span className="block border-b-2 border-transparent pb-1.5 pointer-coarse:pb-3 group-aria-pressed:border-foreground group-aria-pressed:in-[[data-glide]]:border-transparent">{p.label}</span>
            </button>
          ))}
          <Glide line selector="[aria-pressed=true] > span" className="bottom-0 h-0.5 bg-foreground" />
        </div>
      </div>
      {/* Left out of the card's width, so a long command is cut short rather than widening the card. */}
      <div className="flex items-center gap-2 py-1.5 pe-1.5 ps-4 contain-inline-size">
        <code key={cur.id} className="min-w-0 flex-1 truncate font-mono text-control">{cur.shown ?? cur.cmd}</code>
        <CopyButton text={cur.cmd} onCopy={() => track("install_copy", { pkg: cur.id })} />
      </div>
    </div>
  );
}
