import { showcaseLogo, type ShowcaseProject } from "@/lib/showcase";
import { cn } from "@/lib/utils";

/** A project's logo, rendered monochrome on the home page marquee for visual calm and fast GPU compositing. */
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
  const src = showcaseLogo(project, monochrome);
  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={24}
        height={24}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={cn(
          "size-6 shrink-0 object-contain",
          // Pre-baked monochrome assets need no runtime CSS grayscale/contrast filter on animated layers.
          monochrome && "opacity-65 transition-opacity duration-150 group-hover/item:opacity-100",
          className,
        )}
      />
    );
  }
  return (
    <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-md border text-caption font-semibold", className)}>
      {project.name[0]}
    </span>
  );
}
