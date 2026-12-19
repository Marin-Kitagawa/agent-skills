import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/button-hover/";
export const metadata = learnMeta(HREF, "zh");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="默认情况下，悬停在图标本身或图标获得键盘焦点时才播放动效。在按钮、链接或卡片中，图标只占很小一块区域，由整个控件触发动效会更自然。">
        {page.zhTitle}
      </Title>
      <h2>先标记控件，再设置图标</h2>
      <p>给负责触发动效的元素加上 <code>data-kubai-trigger</code>，给图标设置 <code>trigger=&quot;parent&quot;</code>。图标会监听最近的带有 <code>data-kubai-trigger</code> 的祖先元素；如果没有这样的元素，就监听它的直接父元素。</p>
      <Code lang="tsx" code={`import { Trash } from "kubai-icons-react";

export function DeleteButton() {
  return (
    <button data-kubai-trigger className="btn">
      <Trash size={18} trigger="parent" />
      Delete
    </button>
  );
}`} />
      <p>Vue 中的写法相同：</p>
      <Code lang="vue" code={`<script setup>
import { Trash } from "kubai-icons-vue";
</script>

<template>
  <button data-kubai-trigger class="btn">
    <Trash :size="18" trigger="parent" />
    Delete
  </button>
</template>`} />
      <p>Svelte 中的写法：</p>
      <Code lang="svelte" code={`<script>
  import { Trash } from "kubai-icons-svelte";
</script>

<button data-kubai-trigger class="btn">
  <Trash size={18} trigger="parent" />
  Delete
</button>`} />
      <p>Solid 中的写法：</p>
      <Code lang="tsx" code={`import { Trash } from "kubai-icons-solid";

export function DeleteButton() {
  return (
    <button data-kubai-trigger class="btn">
      <Trash size={18} trigger="parent" />
      Delete
    </button>
  );
}`} />
      <p>使用 Web Component 时：</p>
      <Code lang="html" code={`<a href="/settings" data-kubai-trigger>
  <kubai-icon name="settings" size="18" trigger="parent"></kubai-icon>
  Settings
</a>`} />
      <h2>卡片和列表行</h2>
      <p>被标记的元素可以很大，例如一张卡片、表格的一行或一个菜单项。其中所有设置了 <code>trigger=&quot;parent&quot;</code> 的图标会一起播放。</p>
      <Code lang="tsx" code={`import { CalendarCheck, Mail } from "kubai-icons-react";

export function InviteCard() {
  return (
    <a href="/invites/42" data-kubai-trigger className="card">
      <CalendarCheck size={28} trigger="parent" />
      <p>Team review, Friday 10:00</p>
      <Mail size={18} trigger="parent" />
    </a>
  );
}`} />
      <h2 id="auto">让图标自动找到控件</h2>
      <p>使用 <code>trigger=&quot;auto&quot;</code> 时，不需要标记任何元素。图标外层最近的按钮、链接、tab、菜单项、开关或列表选项被悬停或获得键盘焦点时，图标就会播放动效。带有 <code>data-kubai-trigger</code> 的元素同样算作控件。图标和控件之间的包裹元素（例如用来控制图标尺寸的 <code>&lt;span&gt;</code>）不影响查找。</p>
      <Code lang="tsx" code={`import { Folder, Trash } from "kubai-icons-react";

export function Toolbar() {
  return (
    <nav>
      <a href="/files" className="nav-item">
        <span className="icon-slot"><Folder size={18} trigger="auto" /></span>
        Files
      </a>
      <button className="btn">
        <Trash size={18} trigger="auto" />
        Delete
      </button>
    </nav>
  );
}`} />
      <p>链接需要带 <code>href</code> 才算作控件。<code>role</code> 为 <code>&quot;button&quot;</code>、<code>&quot;link&quot;</code>、<code>&quot;tab&quot;</code>、<code>&quot;menuitem&quot;</code>、<code>&quot;menuitemradio&quot;</code>、<code>&quot;menuitemcheckbox&quot;</code>、<code>&quot;switch&quot;</code> 或 <code>&quot;option&quot;</code> 的元素也算作控件。</p>
      <p>使用 <code>&quot;auto&quot;</code> 时，以下图标保持静止：</p>
      <ul>
        <li>外层没有控件的图标，例如标题旁、状态标签中或输入框内的图标。</li>
        <li>表示状态而不是物体的图标：<code>check</code>、<code>circle</code>、<code>dot</code>、<code>chevron-*</code> 和 <code>chevrons-*</code> 系列，以及 <code>loader*</code> 系列。只有名称完全一致的图标才保持静止，<code>circle-check</code>、<code>folder-check</code> 等仍会播放。</li>
        <li>位于带有 <code>data-kubai-still</code> 的元素内的图标。列表、表格或树的每一行都是链接或按钮时，在容器上加上它，鼠标向下移过各行时，图标就不会依次播放。</li>
      </ul>
      <Code lang="tsx" code={`import { File } from "kubai-icons-react";

export function FileList({ files }) {
  return (
    <ul data-kubai-still>
      {files.map((file) => (
        <li key={file.id}>
          <a href={file.url}>
            <File size={16} trigger="auto" />
            {file.name}
          </a>
        </li>
      ))}
    </ul>
  );
}`} />
      <p>如果仍想让这些图标播放，请按上文的方法使用 <code>trigger=&quot;parent&quot;</code> 和 <code>data-kubai-trigger</code>。</p>
      <h2>原生 JavaScript</h2>
      <p>使用 <code>createIcon</code> 时，传入 <code>trigger: &quot;parent&quot;</code>，并在创建图标的同一个任务中把它添加到页面上，因为图标会在这个任务结束后立即查找触发元素：</p>
      <Code lang="js" code={`import { createIcon, Download } from "kubai-icons";

const button = document.querySelector("#export");
button.setAttribute("data-kubai-trigger", "");
button.prepend(createIcon(Download, { size: 18, trigger: "parent" }));`} />
      <p>如果图标要稍后再添加，请使用 <code>animate</code> 和 <code>bindTrigger</code>。详见 <Link href="/zh/docs/javascript/">JavaScript</Link>。</p>
      <h2>由应用自己的状态控制</h2>
      <p>如果动效要跟随悬停以外的状态，例如面板展开或文件拖到放置区域上方，请设置 <code>trigger=&quot;none&quot;</code>，再通过 <code>hover</code> prop 控制。<code>true</code> 播放动效，<code>false</code> 反向播放。</p>
      <Code lang="tsx" code={`import { useState } from "react";
import { Folder } from "kubai-icons-react";

export function DropZone() {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragEnter={() => setOver(true)}
      onDragLeave={() => setOver(false)}
      onDrop={() => setOver(false)}
    >
      <Folder size={40} trigger="none" hover={over} />
      Drop files here
    </div>
  );
}`} />
      <h2>键盘、触屏和切换型图标</h2>
      <ul>
        <li>被标记的元素获得键盘焦点时，会像悬停一样播放动效。鼠标点击后留下的焦点不会触发。</li>
        <li>负责触发动效的元素被禁用时（<code>disabled</code> 或 <code>aria-disabled=&quot;true&quot;</code>），图标不播放动效。</li>
        <li>在触屏设备上，点按一次会正向播放动效，然后反向播放回到原状。</li>
        <li>切换型图标（例如 <code>Bookmark</code>）在被标记的元素被点击时切换状态。可以用 <code>active</code> 和 <code>onActiveChange</code>（Vue 中用 <code>v-model:active</code>，Svelte 中用 <code>bind:active</code>）在应用中保存这个状态。</li>
        <li>设置了 <code>prefers-reduced-motion</code> 时，图标直接切换到结束状态。</li>
      </ul>
      <Faq
        heading="常见问题"
        items={[
          { q: "为什么在按钮里悬停图标时，图标没有动？", a: "有些组件库会给按钮内的图标设置 `pointer-events: none`，图标因此收不到悬停事件。给按钮加上 `data-kubai-trigger`，给图标设置 `trigger=\"parent\"`，就会改由按钮触发动效。也可以不标记按钮，直接给图标设置 `trigger=\"auto\"`。" },
          { q: "应该用 `parent` 还是 `auto`？", a: "`auto` 不需要标记元素，并且会让控件外的图标、表示状态的图标和 `data-kubai-still` 内的图标保持静止。`parent` 会让所有图标都从被标记的元素触发；没有标记时，从直接父元素触发。" },
          { q: "如果没有元素带 `data-kubai-trigger` 会怎样？", a: "设置了 `trigger=\"parent\"` 的图标会监听它的直接父元素。" },
          { q: "一次悬停可以让多个图标一起播放吗？", a: "可以。同一个被标记元素内所有设置了 `trigger=\"parent\"` 的图标，会在该元素被悬停或获得焦点时一起播放。" },
          { q: "可以完全关闭某个图标的动效吗？", a: "可以。设置 `trigger=\"none\"`，并且不传 `hover` prop，图标会一直保持静止状态。" },
        ]}
      />
    </Prose>
  );
}
