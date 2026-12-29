import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title } from "@/components/docs/prose";
import { COMMUNITY_UPDATED, longDate } from "@/lib/doc-date";
import type { Locale } from "@/lib/i18n";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Community packages", path: "/docs/community/", description: "Unofficial packages that bring Kubai Icons to Rust, Python, Compose Multiplatform, Avalonia and other platforms, made and maintained by other people." });

export default function Page({ locale = "en" }: { locale?: Locale } = {}) {
  return (
    <Prose>
      <Title lead={"These packages bring Kubai Icons to more languages and frameworks. They are unofficial: other people make and maintain them."}>Community packages</Title>
      <p className="text-control text-muted-foreground">Last updated: <time dateTime={COMMUNITY_UPDATED}>{longDate(COMMUNITY_UPDATED, locale)}</time></p>
      <table className="stack-phone">
        <thead><tr><th>Package</th><th>Use it for</th><th>Styles</th></tr></thead>
        <tbody>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/Chevey339/kubai_icons_flutter">kubai_icons_flutter</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">Chevey339</span></td><td>Flutter. There is also an <Link href="/docs/flutter/">official package</Link>.</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">Layered, two-tone and line</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/cuberwu/kubai-icons-compose">kubai-icons-compose</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">cuberwu</span></td><td>Compose Multiplatform on Android, iOS and desktop</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">Layered, two-tone and line</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/OvertakeWin/kubai-icons-rune">kubai-icons-rune</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">OvertakeWin</span></td><td>Native Rust apps built with Rune</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">Layered, two-tone and line</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/phucdm2012/KubaiIcons">KubaiIcons</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">phucdm2012</span></td><td>Python, as still images in NumPy arrays</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">Layered, two-tone and line</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/Sylinko/KubaiIcons.Avalonia">KubaiIcons.Avalonia</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">Sylinko</span></td><td>Avalonia apps on .NET</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">Layered and two-tone</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/native-shell/nsh-icon">nsh-icon-kubai</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">native-shell</span></td><td>Native Shell (NSH) apps in Rust and TSX, as still icons. There is also an <Link href="/docs/nsh/">official package</Link>.</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">Two-tone and line</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/honsunrise/nsh-icons">nsh-icons-kubai</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">honsunrise</span></td><td>Native Shell (NSH) apps in Rust and TSX. There is also an <Link href="/docs/nsh/">official package</Link>.</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">Layered, two-tone and line</td></tr>
        </tbody>
      </table>
      <p>Each package has its own version numbers and may not include the newest icons. Its repository explains how to install it and which license it uses.</p>
      <p>If something goes wrong in one of these packages, report it in that package&apos;s repository.</p>
      <h2>Add a package</h2>
      <p>To list a package you made, <a href={`${REPO}/issues/new?template=feedback.yml`}>open an issue</a> with a link to its repository.</p>
    </Prose>
  );
}
