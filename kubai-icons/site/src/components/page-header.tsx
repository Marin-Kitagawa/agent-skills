import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/breadcrumbs";
import { Heading } from "@/components/kit/layout";

/**
 * The top of a listing page: the trail to it, its title, count and lead, and what can be done with the
 * whole page. The actions sit at the end of the trail's row; on narrow screens, where that row has
 * no room for them, they follow the lead.
 */
export function PageHeader({ trail, title, count, lead, actions }: { trail: Crumb[]; title: ReactNode; count?: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)] gap-x-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="min-w-0"><Breadcrumbs trail={trail} /></div>
      <Heading level={1} title={title} note={count} lead={lead} className="mt-8 md:col-span-2" />
      {/* The buttons are taller than the trail. The negative margin keeps the title at the same height with or without them. */}
      {actions && <div className="flex flex-wrap items-center gap-3 max-md:mt-4 md:col-start-2 md:row-start-1 md:-my-2">{actions}</div>}
    </header>
  );
}
