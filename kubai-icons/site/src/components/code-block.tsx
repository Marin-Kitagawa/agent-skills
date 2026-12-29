import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { card } from "./kit/styles";
import { ScrollArea } from "./ui/scroll-area";

/**
 * A code sample with its language label and a Copy button. `html` is the code already
 * highlighted (see lib/highlight.ts); the Copy button always copies the plain `code`.
 * `short` keeps a long sample to a usual height, where it scrolls.
 */
export function CodeBlock({ code, html, lang, className, short, onCopy }: { code: string; html?: string | null; lang?: string; className?: string; short?: boolean; onCopy?: () => void }) {
  const sample = (
    <pre className="py-3.5 pe-12 ps-4 font-mono text-code whitespace-pre-wrap [overflow-wrap:anywhere]">
      {html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code}</code>}
    </pre>
  );
  return (
    <div dir="ltr" className={cn("group relative", card, className)}>
      {lang ? <div className="border-b px-4 py-2 font-mono text-caption uppercase tracking-wider text-muted-foreground">{lang}</div> : null}
      {short ? <ScrollArea arrows={false} className="h-36">{sample}</ScrollArea> : sample}
      <CopyButton text={code} className="absolute top-2.5 end-2.5" />
    </div>
  );
}
