import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/breadcrumbs";
import { Heading } from "@/components/kit/layout";

/**
 * The top of a listing page: the trail to it, its title, count and lead, and what can be done with the
 * whole page. The actions stand at the end of the title's first line; on narrow screens, where that
 * line has no room for them, they follow the lead.
 */
export function PageHeader({ trail, title, count, lead, actions }: { trail: Crumb[]; title: ReactNode; count?: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)] gap-x-8 lg:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0 lg:col-span-2"><Breadcrumbs trail={trail} /></div>
      <Heading level={1} title={title} note={count} lead={lead} className="mt-8" />
      {/* Beside the title, the row is one line of it tall, which centres the buttons on that line. */}
      {actions && <div className="flex flex-wrap items-center gap-3 text-title max-lg:mt-4 lg:mt-8 lg:h-lh lg:flex-nowrap">{actions}</div>}
    </header>
  );
}
