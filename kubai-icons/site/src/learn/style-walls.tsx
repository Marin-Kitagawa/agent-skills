// The walls with the number of icons on them, which is read from the icon list at build time.
import { styleIcons } from "@/lib/catalog";
import * as Wall from "./style-wall";

/** Every two-tone icon. */
export const DuotoneWall = () => <Wall.DuotoneWall count={styleIcons("duotone").length} />;
/** Every line icon. */
export const LineWall = () => <Wall.LineWall count={styleIcons("line").length} />;
