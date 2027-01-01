import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { sample } from "./kit/styles";
import { ScrollArea } from "./ui/scroll-area";

/**
 * A code sample with its language label and a Copy button. `html` is the code already
 * highlighted (see lib/highlight.ts); the Copy button always copies the plain `code`.
 * `short` keeps a long sample to a usual height, where it scrolls. `joined` makes it the lower part of a box
 * whose top is a <TabsList>, with the Copy button centred under the row's arrow.
 */
export function CodeBlock({ code, html, lang, className, short, joined, onCopy }: { code: string; html?: string | null; lang?: string; className?: string; short?: boolean; joined?: boolean; onCopy?: () => void }) {
  const text = (
    <pre className="py-3.5 pe-12 ps-4 font-mono text-control leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
      {html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code}</code>}
    </pre>
  );
  return (
    <div dir="ltr" className={cn("group relative", sample, joined && "rounded-t-none rounded-b-control border-t-0", className)}>
      {lang ? <div className="border-b px-4 py-2 font-mono text-caption text-muted-foreground">{lang}</div> : null}
      {short ? <ScrollArea arrows={false} className="h-36">{text}</ScrollArea> : text}
      <CopyButton text={code} className={cn("absolute top-2.5", joined ? "end-1" : "end-2.5")} />
    </div>
  );
}
