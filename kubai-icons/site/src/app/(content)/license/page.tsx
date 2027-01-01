import { pageMeta } from "@/lib/seo";
import { Prose, Title } from "@/components/docs/prose";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "License", path: "/license/", description: "Licensing for Kubai Icons: the icons and packages are MIT licensed, the website is all rights reserved, and the agent skill is source-available." });

export default function Page() {
  return (
    <Prose>
      <Title lead={"The icons and packages are MIT licensed, the website is all rights reserved, and the skill is source-available."}>License</Title>
      <div className="my-5 space-y-5">
          <h2>Icons & packages</h2>
          <p>The icons and the packages <code>kubai-icons</code>, <code>kubai-icons-react</code>, <code>kubai-icons-vue</code>, <code>kubai-icons-svelte</code>, <code>kubai-icons-solid</code>, <code>kubai-icons-react-native</code>, <code>kubai-icons-static</code>, <code>KubaiIcons</code> (Swift), <code>kubai_icons</code> (Flutter), <code>kubai-icons</code> (Rust), <code>kubai-icons-nsh</code> (NSH) and the Go modules for MyGo and NSGo are released under the <a href={`${REPO}/blob/master/licenses/LICENSE-ICONS`}>MIT License</a>. Commercial use, modification and redistribution are permitted, provided the copyright notice is retained with the source. Attribution in shipped products is not required.</p>
          <h2>Style engine</h2>
          <p>The style engine, published as <code>kubai-icons-style</code>, is source-available under the <a href={`${REPO}/blob/master/licenses/LICENSE-ENGINE`}>Kubai Style Engine License</a>. It is free to use for any product, commercial or not. The restyled icons may not be published as an icon library, and the engine may not be used in another icon library or icon tool.</p>
          <h2>Website</h2>
          <p>The website, including its code, text, design and layout, is <a href={`${REPO}/blob/master/licenses/LICENSE-SITE`}>all rights reserved</a>. Its source may be read and run locally to prepare a contribution. Copying, hosting or redistributing it requires written permission. The icons on the website remain under the MIT License.</p>
          <h2>Skill</h2>
          <p>The skill is source-available under the <a href={`${REPO}/blob/master/LICENSE`}>Kubai Icons License</a>. It may be installed and run, including for commercial work. Icons drawn with it belong to their author. They may not be published or sold as a general-purpose icon set, pack or library; an icon set for one product, brand or organization, including its design system, may be published.</p>
          <p>The license that applies to each file is listed in <a href={`${REPO}/blob/master/LICENSING.md`}>LICENSING.md</a>.</p>
          <h2>Credit</h2>
          <p>Credit is welcome but never required. If Kubai Icons is part of your product, or your own icon set took ideas from it, a link to <a href="https://icons.kubai.design/">icons.kubai.design</a> is appreciated. A line like “Icons by Kubai Icons” is enough.</p>
          <h2>Trademarks</h2>
          <p>The Kubai and Lumno names and logos are not covered by any of these licenses.</p>
        </div>
    </Prose>
  );
}
