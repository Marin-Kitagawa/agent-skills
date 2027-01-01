import { showcaseLogo, type ShowcaseProject } from "@/lib/showcase";
import { asset } from "@/lib/site";
import { cn } from "@/lib/utils";

/** A hairline around a monochrome logo's own shape, so a white one keeps its edge. */
const OUTLINE =
  "[--edge:rgb(0_0_0/.28)] [filter:drop-shadow(.5px_0_0_var(--edge))_drop-shadow(-.5px_0_0_var(--edge))_drop-shadow(0_.5px_0_var(--edge))_drop-shadow(0_-.5px_0_var(--edge))] dark:[--edge:rgb(255_255_255/.35)]";

/** A project's logo. On the home page it is monochrome, for visual calm, and takes its colours while its link is pointed at or focused. A project with a mark shows that there instead, faint until then. */
export function ShowcaseLogo({
  project,
  monochrome = false,
  eager = false,
  className,
}: {
  project: ShowcaseProject;
  monochrome?: boolean;
  eager?: boolean;
  className?: string;
}) {
  if (monochrome && project.mark) {
    return (
      <img
        src={asset(`/showcase/mono/${project.mark}`)}
        alt=""
        width={24}
        height={24}
        decoding="async"
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        className={cn("size-6 shrink-0 object-contain opacity-65 transition-opacity duration-150 group-hover/item:opacity-100 group-focus-visible/item:opacity-100", className)}
      />
    );
  }
  const src = showcaseLogo(project);
  const mono = monochrome ? showcaseLogo(project, true) : null;
  const image = { alt: "", width: 24, height: 24, decoding: "async", draggable: false } as const;
  const loading = eager ? "eager" : "lazy";
  if (src && mono) {
    return (
      <span className={cn("relative size-6 shrink-0", className)}>
        <img {...image} src={mono} loading={loading} className={cn(OUTLINE, "size-full object-contain opacity-65 transition-opacity duration-150 group-hover/item:opacity-0 group-focus-visible/item:opacity-0")} />
        <img {...image} src={src} loading="lazy" className="absolute inset-0 size-full object-contain opacity-0 transition-opacity duration-150 group-hover/item:opacity-100 group-focus-visible/item:opacity-100" />
      </span>
    );
  }
  if (src) return <img {...image} src={src} loading={loading} className={cn("size-6 shrink-0 object-contain", className)} />;
  return (
    <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-md border text-caption font-semibold", className)}>
      {project.name[0]}
    </span>
  );
}
