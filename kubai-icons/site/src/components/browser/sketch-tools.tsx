// The pencil and the eraser that stand in for the pointer over the sketch pad: whole but short, in
// plain greys. Both are drawn upright with their working end at the bottom middle, where they turn.
import { useId } from "react";

type ToolProps = { className?: string; style?: React.CSSProperties };
const useIds = () => "t" + useId().replace(/[^a-zA-Z0-9_-]/g, "");

/** Lit from the left, as something round is. */
function Shades({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-light`}><stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#F1F2F5" /><stop offset="1" stopColor="#C6CBD3" /></linearGradient>
      <linearGradient id={`${id}-dark`}><stop offset="0" stopColor="#A3A9B3" /><stop offset=".45" stopColor="#7C838E" /><stop offset="1" stopColor="#545A64" /></linearGradient>
    </defs>
  );
}

export function PencilTool(props: ToolProps) {
  const id = useIds();
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 38" aria-hidden {...props}>
      <Shades id={id} />
      <path d="M2 24L7 37.5L12 24Z" fill={`url(#${id}-light)`} stroke="#8B929D" strokeWidth=".6" strokeLinejoin="round" />
      <path d="M5.4 33.2L7 37.5L8.6 33.2Q7 32.3 5.4 33.2Z" fill="#1F2329" />
      <path d="M2 8H12V25Q10.3 27.4 8.7 25.4Q7 27.4 5.3 25.4Q3.7 27.4 2 25Z" fill={`url(#${id}-dark)`} stroke="#4A505A" strokeWidth=".5" strokeLinejoin="round" />
      <path d="M2 8V4A3 3 0 0 1 5 1H9A3 3 0 0 1 12 4V8Z" fill={`url(#${id}-light)`} stroke="#8B929D" strokeWidth=".6" />
    </svg>
  );
}

export function EraserTool(props: ToolProps) {
  const id = useIds();
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 30" aria-hidden {...props}>
      <Shades id={id} />
      <path d="M1.5 5A4 4 0 0 1 5.5 1H12.5A4 4 0 0 1 16.5 5V24.5A5 5 0 0 1 11.5 29.5H6.5A5 5 0 0 1 1.5 24.5Z" fill={`url(#${id}-light)`} stroke="#8B929D" strokeWidth=".6" />
      <path d="M1 7H17V19H1Z" fill={`url(#${id}-dark)`} stroke="#4A505A" strokeWidth=".5" strokeLinejoin="round" />
    </svg>
  );
}
