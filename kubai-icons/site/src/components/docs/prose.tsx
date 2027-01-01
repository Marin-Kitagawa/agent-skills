import type { ReactNode } from "react";
import { CodeBlock } from "@/components/code-block";
import { highlight } from "@/lib/highlight";

export function Prose({ children }: { children: ReactNode }) {
  return (
    <article className="prose-table max-w-3xl space-y-5 text-body [&_a:not([data-slot])]:underline [&_a:not([data-slot])]:decoration-dashed [&_a:not([data-slot])]:decoration-1 [&_a:not([data-slot])]:decoration-foreground/30 [&_a:not([data-slot])]:underline-offset-[0.3em] [&_a:not([data-slot])]:transition-colors [&_a:not([data-slot])]:hover:decoration-foreground/70 [&_code:not(pre_code)]:box-decoration-clone [&_code:not(pre_code)]:rounded-sm [&_code:not(pre_code)]:bg-muted [&_code:not(pre_code)]:px-1.5 [&_code:not(pre_code)]:py-0.5 [&_code:not(pre_code)]:font-mono [&_code:not(pre_code)]:text-control [&_table_code:not(pre_code)]:text-caption [&_code:not(pre_code)]:[direction:ltr] [&_code:not(pre_code)]:[unicode-bidi:isolate] [&_code:not(pre_code)]:[overflow-wrap:anywhere] [&_h2]:mt-12 [&_h2]:scroll-mt-20 [&_h2]:text-body [&_h2]:leading-snug [&_h2]:font-semibold [&_li]:ms-5 [&_li]:list-disc [&_li]:ps-1 [&_table]:w-full [&_table]:text-control [&_td:last-child]:[overflow-wrap:anywhere] [&_td:not(:last-child)_code]:[overflow-wrap:normal] [&_td]:border-t [&_td]:py-2 [&_td]:pe-4 [&_td]:align-top [&_th]:pb-2 [&_th]:pe-4 [&_th]:text-start [&_th]:font-semibold">
      {children}
    </article>
  );
}
export function Title({ children, lead }: { children: ReactNode; lead?: ReactNode }) {
  return (
    <header className="mb-8 space-y-3">
      <h1 className="font-heading text-title font-semibold">{children}</h1>
      {lead ? <p className="text-body text-muted-foreground">{lead}</p> : null}
    </header>
  );
}
/** A code sample, highlighted while the page is built. */
export async function Code({ code, lang }: { code: string; lang?: string }) {
  return <CodeBlock code={code} lang={lang} html={await highlight(code, lang)} />;
}
