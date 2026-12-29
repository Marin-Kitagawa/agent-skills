import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/no-build/";
export const metadata = learnMeta(HREF, "en");

const SCRIPT = `<script type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>`;

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="The <kubai-icon> web component brings every icon to any page with one script tag. It needs no bundler and no install, and it works in plain HTML, CMS pages and frameworks that render custom elements.">
        {page.title}
      </Title>
      <h2>Plain HTML</h2>
      <p>Load the component once, in the <code>&lt;head&gt;</code> or anywhere before the icons. Then write one element per icon:</p>
      <Code lang="html" code={`${SCRIPT}

<kubai-icon name="folder"></kubai-icon>
<kubai-icon name="bell-off" size="32" color="#F97316" variant="soft" label="Muted"></kubai-icon>`} />
      <p>The script loads each icon&apos;s file from the same CDN the first time that icon is used, so a page downloads only the icons it shows. The element reserves its size before the icon arrives, so the layout doesn&apos;t shift.</p>
      <h2>Attributes</h2>
      <table className="props-phone">
        <thead><tr><th>Attribute</th><th>Default</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>name</code></td><td>None</td><td>The icon&apos;s kebab-case name, such as <code>folder-plus</code>. An unknown name renders nothing.</td></tr>
          <tr><td><code>icon-style</code></td><td>layered</td><td><code>duotone</code> for the <Link href="/docs/guides/duotone/">two-tone style</Link> or <code>line</code> for the <Link href="/docs/guides/line/">line style</Link>; leave unset for layered icons.</td></tr>
          <tr><td><code>size</code></td><td>24</td><td>Width and height in pixels.</td></tr>
          <tr><td><code>color</code></td><td>currentColor</td><td>The accent color that every tone is calculated from.</td></tr>
          <tr><td><code>variant</code></td><td>color / outline</td><td>Layered: <code>color</code> or <code>soft</code>. Line: <code>outline</code>, <code>line-duo</code>, <code>fill</code> or <code>solid-tint</code>.</td></tr>
          <tr><td><code>stroke-width</code></td><td>2</td><td>Stroke width for <code>icon-style=&quot;line&quot;</code> (any value above 0).</td></tr>
          <tr><td><code>badge-color</code></td><td>dark gray</td><td>Color of the badge disc, or <code>semantic</code>.</td></tr>
          <tr><td><code>trigger</code></td><td>hover</td><td><code>hover</code>, <code>parent</code>, <code>auto</code> or <code>none</code>. See below.</td></tr>
          <tr><td><code>label</code></td><td>None</td><td>Accessible name. Without it, screen readers skip the icon.</td></tr>
        </tbody>
      </table>
      <p>Changing an attribute later, for example from your own script, redraws the icon.</p>
      <h2>Play the motion when a link or button is hovered</h2>
      <p>Add <code>data-kubai-trigger</code> to the link or button and <code>trigger=&quot;parent&quot;</code> to the icon. Without the attribute, the icon listens to its direct parent.</p>
      <Code lang="html" code={`<a href="/downloads" data-kubai-trigger>
  <kubai-icon name="download" size="18" trigger="parent"></kubai-icon>
  Downloads
</a>`} />
      <p>To skip the marker, set <code>trigger=&quot;auto&quot;</code>: the icon plays from the closest button, link, tab, menu item, switch or listbox option around it. See <Link href="/docs/guides/button-hover/#auto">Play from a button</Link> for the icons it leaves still.</p>
      <h2>WordPress & other CMSs</h2>
      <p>In the WordPress block editor, add a <strong>Custom HTML</strong> block and paste the script tag and the icons into it. If you use icons on many pages, add the script tag once to the site&apos;s header instead, through your theme or a plugin that inserts code into the head, and use only the <code>&lt;kubai-icon&gt;</code> elements in your blocks. The same approach works in any CMS or site builder that accepts custom HTML.</p>
      <Code lang="html" code={`${SCRIPT}

<p style="color: #14B8A6">
  <kubai-icon name="leaf" size="28"></kubai-icon>
  Grown without pesticides
</p>`} />
      <h2>Svelte & SvelteKit</h2>
      <p>In a Svelte 5 app with a build step, use the <Link href="/docs/svelte/">Svelte package</Link> instead: it renders icons on the server and takes props. Without a build step, add the script tag to <code>src/app.html</code> in SvelteKit, or to <code>index.html</code> in a Vite app. Svelte renders custom elements as they are, and attributes can be bound:</p>
      <Code lang="svelte" code={`<script>
  let { icon = "folder" } = $props();
</script>

<kubai-icon name={icon} size="24"></kubai-icon>`} />
      <h2 id="solid">Solid</h2>
      <p>For Solid 1.9 and later, use the <Link href="/docs/solid/">Solid package</Link>, which renders on the server and takes props. Solid 2 has no package yet: there the icons come from this web component until the package moves to Solid 2. It plays the same motion and takes the same attributes, but your app&apos;s state can&apos;t drive it (there are no <code>active</code> or <code>hover</code> props, and an icon a tap toggles keeps that state inside the element), it isn&apos;t rendered on the server, and it loads each icon the first time the page shows it.</p>
      <p>Add the script tag to <code>index.html</code>. Solid renders custom elements as they are, and static attributes such as <code>size=&quot;24&quot;</code> work in any version. Binding an attribute to a signal depends on the version. In Solid 1, write <code>attr:name</code>: a plain <code>{"name={...}"}</code> sets a DOM property, which the element ignores. In Solid 2, attributes are the default, so write <code>{"name={...}"}</code>.</p>
      <Code lang="tsx" code={`import { createSignal } from "solid-js";

const [icon, setIcon] = createSignal("inbox");

// Solid 1
<kubai-icon attr:name={icon()} size="24"></kubai-icon>

// Solid 2
<kubai-icon name={icon()} size="24"></kubai-icon>`} />
      <p>With TypeScript, declare the element once, for example in <code>src/kubai-icon.d.ts</code>. For Solid 2, write <code>@solidjs/web</code> instead of <code>solid-js</code> in both places and leave out the <code>attr:name</code> line.</p>
      <Code lang="ts" code={`import "solid-js";

declare module "solid-js" {
  namespace JSX {
    interface IntrinsicElements {
      "kubai-icon": JSX.HTMLAttributes<HTMLElement> & {
        name?: string;
        "icon-style"?: "layered" | "duotone" | "line";
        size?: number | string;
        color?: string;
        variant?: "color" | "soft" | "outline" | "line-duo" | "fill" | "solid-tint";
        "stroke-width"?: number | string;
        "badge-color"?: string;
        trigger?: "hover" | "parent" | "auto" | "none";
        label?: string;
        "attr:name"?: string;
      };
    }
  }
}`} />
      <h2>Angular</h2>
      <p>Add the script tag to <code>src/index.html</code>. Angular rejects unknown elements unless the component allows them, so add <code>CUSTOM_ELEMENTS_SCHEMA</code>:</p>
      <Code lang="ts" code={`import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";

@Component({
  selector: "app-toolbar",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <button data-kubai-trigger>
      <kubai-icon name="settings" size="18" trigger="parent"></kubai-icon>
      Settings
    </button>
    <kubai-icon [attr.name]="iconName"></kubai-icon>
  \`,
})
export class ToolbarComponent {
  iconName = "inbox";
}`} />
      <p>Use <code>[attr.name]</code> to bind an attribute from a component property.</p>
      <h2>Astro</h2>
      <p>Add the script tag to your layout&apos;s <code>&lt;head&gt;</code> with <code>is:inline</code>, so Astro leaves it as it is, then use the element in any page or component:</p>
      <Code lang="astro" code={`---
// src/layouts/Base.astro
---
<html lang="en">
  <head>
    <script is:inline type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>
  </head>
  <body>
    <kubai-icon name="rocket" size="32"></kubai-icon>
    <slot />
  </body>
</html>`} />
      <h2>Images without any script</h2>
      <p>Where scripts aren&apos;t allowed, such as a README or a Markdown page, use a static SVG file in an <code>&lt;img&gt;</code> tag. It has no motion. See <Link href="/docs/static/">Static SVG</Link>.</p>
      <Code lang="html" code={`<img src="https://icons.kubai.design/api/icon/folder.svg?color=EC4899" width="28" height="28" alt="" />`} />
      <Faq
        heading="Questions"
        items={[
          { q: "Which version does the CDN script load?", a: "A URL with `@0` loads the latest 0.x release, so new icons become available without changing the page. The CDN can take a while to switch to a new release. Pin an exact version, such as `kubai-icons@0.31.1`, to keep a page unchanged." },
          { q: "Does the web component work with React, Vue, Svelte or Solid?", a: "It does, but the `kubai-icons-react`, `kubai-icons-vue`, `kubai-icons-svelte` and `kubai-icons-solid` packages are a better fit there: they render on the server and take props." },
          { q: "How do I find an icon's name?", a: "Open the icon browser and search by word or meaning. Each icon's panel shows its kebab-case name, such as `calendar-check`." },
          { q: "Is the motion accessible?", a: "Keyboard focus plays the motion as hover does, a tap plays it on touch screens, and `prefers-reduced-motion` skips the animation." },
        ]}
      />
    </Prose>
  );
}
