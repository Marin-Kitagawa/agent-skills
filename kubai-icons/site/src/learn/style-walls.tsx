// The walls with the number of icons on them, which is read from the icon list at build time.
import { sharedIcons, styleIcons } from "@/lib/catalog";
import { SharedWall as Shared } from "./shared-wall";
import * as Wall from "./style-wall";

/** Every two-tone icon. */
export const DuotoneWall = () => <Wall.DuotoneWall count={styleIcons("duotone").length} />;
/** Every line icon. */
export const LineWall = () => <Wall.LineWall count={styleIcons("line").length} />;
/** The same icons in all three styles, with a switch between them. */
export const SharedWall = () => <Shared names={sharedIcons(144)} />;
