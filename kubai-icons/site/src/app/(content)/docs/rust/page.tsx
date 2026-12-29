import { pageMeta } from "@/lib/seo";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO, RUST_PACKAGE } from "@/lib/site";

export const metadata = pageMeta({ title: "Animated icons for Rust", path: "/docs/rust/", description: "Add the kubai-icons crate to draw the layered, two-tone and line icons and their hover motion as SVG in any Rust program." });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons</code> is a Rust crate that writes the layered, two-tone and line icons as SVG, at rest or at any moment of the same motion as on the web. It runs no JavaScript and depends on no UI toolkit.</>}>Rust</Title>
      <h2>Install</h2>
      <Code lang="bash" code={`cargo add ${RUST_PACKAGE}`} />
      <p>It requires Rust 1.82 or later. Versions follow the npm packages.</p>
      <p>The crate returns SVG as text, so your program needs an SVG renderer, such as <a href="https://crates.io/crates/resvg">resvg</a>, or a web view to show it.</p>
      <h2>Use</h2>
      <p>Each style is a module with a function for every icon:</p>
      <Code lang="rust" code={`use kubai_icons::{duotone, layered, line};

let blue = [0x53, 0x93, 0xFF]; // red, green and blue

let folder = layered::folder().svg(&layered::paint(blue));
let camera = duotone::camera().svg(&duotone::paint(blue));
let lock = line::lock().look(line::Variant::Outline, 2.0).svg(&line::paint(blue));`} />
      <p>Names are the icon names on the website in snake case: <code>alarm-clock</code> is <code>alarm_clock</code>. A name that Rust reserves ends with an underscore, such as <code>line::type_</code>. A misspelled name fails to compile.</p>
      <h2>Motion</h2>
      <p>A <code>Player</code> keeps the state of one icon on screen. Tell it when the pointer comes and goes, and ask it for each frame:</p>
      <Code lang="rust" code={`use kubai_icons::layered;

let icon = layered::folder();
let paint = layered::paint([0x53, 0x93, 0xFF]);
let mut player = layered::Player::default();

// The pointer is over the icon. Times are milliseconds on your clock.
player.hover(icon, true, now);

// Draw it, and ask for the next frame while more is true.
let (svg, more) = player.frame(icon, now, &paint);`} />
      <ul>
        <li>A layered or two-tone icon holds its pose while it is hovered and then goes back.</li>
        <li>A line icon plays once. A looping one repeats until the pointer leaves.</li>
        <li>Without a player, <code>svg_at</code> draws the icon at a time you give, in milliseconds after the hover starts.</li>
      </ul>
      <p>The crate does not read the system setting for reduced motion. When it is on, use <code>jump</code> instead of <code>hover</code> for layered and two-tone icons, and keep line icons still.</p>
      <h2>Options</h2>
      <Code lang="rust" code={`use kubai_icons::layered::{self, Paint, Variant};

let icon = layered::folder_plus();
let paint = Paint {
    variant: Variant::Soft,
    badge: icon.tone(), // green for add, red for remove
    ..layered::paint([0x53, 0x93, 0xFF])
};
let svg = icon.svg(&paint);`} />
      <table>
        <thead><tr><th>Property</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>paint</code></td><td>The colors of an icon, derived from the one color you pass, as on the web.</td></tr>
          <tr><td><code>badge</code></td><td>The color of a corner badge, such as a plus or a check. <code>tone</code> gives the color of its meaning for layered and line icons.</td></tr>
          <tr><td><code>Variant</code></td><td>Layered: <code>Color</code> (default) or <code>Soft</code>. Line: <code>Outline</code> (default), <code>LineDuo</code>, <code>Fill</code> or <code>SolidTint</code>.</td></tr>
          <tr><td><code>look</code></td><td>Line: the variant and the stroke width. Any width above 0 is drawn as on the web.</td></tr>
          <tr><td><code>select</code></td><td>Layered: turns an icon with an on state, such as a bookmark, on or off.</td></tr>
          <tr><td><code>elements</code></td><td>The drawing without its <code>&lt;svg&gt;</code> element, to use inside an SVG of your own.</td></tr>
          <tr><td><code>ids</code></td><td>A prefix for the ids in the SVG. Icons that share a document or a web page each need their own.</td></tr>
        </tbody>
      </table>
      <h2>App size</h2>
      <p>Only the icons you name in your code are built into your app.</p>
      <p>For an icon picker, <code>ALL</code> in each module lists every icon by name. Using it builds all the icons of that style into the app.</p>
      <h2>Differences from the web</h2>
      <p>Text in a few dozen icons, such as <code>calendar</code> and <code>languages</code>, is drawn as outlines from the Go Bold font, which differs a little from the system font on the web.</p>
      <h2>Updating</h2>
      <p>New icons come out in new releases. To update, raise the version of <code>kubai-icons</code> in <code>Cargo.toml</code>.</p>
      <p>The package is published from <a href={`${REPO}/tree/master/packages/rust`}>packages/rust</a> in the main repository on each release. Report issues there. It was started by <a href="https://github.com/ahonn">ahonn</a>, who ported the motion of the two-tone and line icons to Rust.</p>
    </Prose>
  );
}
