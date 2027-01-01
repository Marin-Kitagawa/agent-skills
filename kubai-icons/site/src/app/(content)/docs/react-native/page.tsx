import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { PACKAGES, REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Animated icons for React Native", path: "/docs/react-native/", description: "Install kubai-icons-react-native to use the layered, two-tone and line icons as components in React Native and Expo apps, with motion that plays on tap." });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons-react-native</code> provides the layered, two-tone and line icons as React Native components, with the same motion as on the web. It draws them with <code>react-native-svg</code> and works in Expo.</>}>React Native</Title>
      <h2>Install</h2>
      <p>With Expo:</p>
      <Code lang="bash" code={`npx expo install react-native-svg
npm install ${PACKAGES.reactNative}`} />
      <p>Without Expo:</p>
      <Code lang="bash" code={`npm install ${PACKAGES.reactNative} react-native-svg
npx pod-install`} />
      <p>It requires React Native 0.79 or later and <code>react-native-svg</code> 15 or later.</p>
      <h2>Use</h2>
      <p>Import each icon from its own file, by the name it has on the website:</p>
      <Code lang="tsx" code={`import Bell from "kubai-icons-react-native/layered/icons/bell";
import Folder from "kubai-icons-react-native/duotone/icons/folder";
import Lock from "kubai-icons-react-native/line/icons/lock";

<Bell size={32} color="#F97316" />
<Folder size={32} color="#5A76F2" />
<Lock color="#1F2937" strokeWidth={1.5} />`} />
      <p>Find names in the <Link href="/icons/">icon browser</Link>. <Link href="/docs/guides/styles/">Choose a style</Link> compares the styles.</p>
      <p>On the web, the shadow and highlight of the layered icons are SVG filters. This package draws them as paths, which is faster on Android. The result is very close to the web version, but not identical.</p>
      <h2>Motion</h2>
      <p>An icon plays its motion once when it is tapped. To play it for something else:</p>
      <Code lang="tsx" code={`import { KubaiMotionArea } from "kubai-icons-react-native";

// With the button around it
<KubaiMotionArea>
  <Pressable onPress={save}>
    <Download />
    <Text>Save</Text>
  </Pressable>
</KubaiMotionArea>

<Wifi active={connecting} />       // while your state is true
<Bell trigger={unread} />          // once per change
<Folder interactive={false} />     // not at all`} />
      <ul>
        <li><code>KubaiMotionArea</code> plays the icons inside it when any part of it is tapped. It only watches, so the button inside works as usual, and a scroll does not count as a tap.</li>
        <li><code>active</code> runs a layered or two-tone motion in while it is true and back when it turns false, for toggles and selected tabs. A layered icon with two states, such as <code>bookmark</code>, changes to its other state instead. A line icon plays each time it turns true, and a looping one repeats until it turns false.</li>
        <li><code>trigger</code> plays the motion once each time its value changes, for example a count of unread messages.</li>
      </ul>
      <p>An icon with <code>active</code> or <code>trigger</code> no longer plays when it is tapped.</p>
      <p>When reduced motion is turned on, layered and two-tone icons jump to each pose, and line icons stay still.</p>
      <h2>Options</h2>
      <table>
        <thead><tr><th>Parameter</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td>Width and height, 24 by default.</td></tr>
          <tr><td><code>color</code></td><td>The color the whole icon is derived from, black by default. React Native has no text color for an icon to inherit, so set it yourself, also for dark mode.</td></tr>
          <tr><td><code>badgeColor</code></td><td>The color of a corner badge, such as a plus or a check. <code>&quot;semantic&quot;</code> colors each badge by its meaning: green for add, red for remove.</td></tr>
          <tr><td><code>lightColor</code></td><td>Two-tone and line: the light tone. Without one, it is mixed from <code>color</code>.</td></tr>
          <tr><td><code>accessibilityLabel</code></td><td>The accessibility label. Without one, the icon is decorative and hidden from assistive technology.</td></tr>
          <tr><td><code>strokeWidth</code></td><td>Line: the stroke width, 2 by default.</td></tr>
          <tr><td><code>variant</code></td><td>Layered: <code>color</code> (default) or <code>soft</code>. Line: <code>outline</code> (default), <code>line-duo</code>, <code>fill</code> or <code>solid-tint</code>.</td></tr>
          <tr><td><code>background</code></td><td>Line: the color that the light tones of <code>line-duo</code> and <code>solid-tint</code> are mixed with, white by default.</td></tr>
        </tbody>
      </table>
      <p>Other props are passed to the <code>Svg</code> component, and for layered icons to the <code>View</code> around it. Colors can be any that React Native accepts.</p>
      <p>Line icons can be reshaped anywhere from round to sharp with the <Link href="/docs/guides/style-engine/">style engine</Link>.</p>
      <h2>App size</h2>
      <p>With an import per icon, only the icons you use are built into your app. You can also import by name:</p>
      <Code lang="tsx" code={`import { Bell } from "kubai-icons-react-native/layered";
import { Folder } from "kubai-icons-react-native/duotone";
import { Lock } from "kubai-icons-react-native/line";`} />
      <p>An import by name goes through a file that lists every icon of the style. Unless your bundler removes unused code, all of them end up in your app.</p>
      <h2>Updating</h2>
      <p>New icons come out in new releases. To update, run <code>npm install kubai-icons-react-native@latest</code>.</p>
      <p>The source and an Expo example app are in <a href={`${REPO}/tree/master/packages/react-native`}>packages/react-native</a> in the main repository. Report issues there.</p>
    </Prose>
  );
}
