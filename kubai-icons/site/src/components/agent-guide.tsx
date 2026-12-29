"use client";
import { useState } from "react";
import { CopyIcon } from "@/components/kit/ui-icons";
import { copyText } from "@/components/copy-button";
import { Segmented } from "@/components/kit/segmented";
import { card } from "@/components/kit/styles";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger, drawerEnd } from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { track } from "@/lib/analytics";
import { productPrompt, slidesPrompt } from "@/lib/site";
import { useLocale, useTr } from "@/lib/use-locale";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";

type Use = "product" | "slides";

/** Opens the prompts that hand the icons to an agent, one for each way of using them. */
export function AgentGuide({ className }: { className?: string }) {
  const locale = useLocale();
  const tr = useTr();
  const phone = usePhone();
  const [use, setUse] = useState<Use>("product");
  const prompts: Record<Use, string> = { product: productPrompt(locale), slides: slidesPrompt(locale) };
  const copy = () => {
    copyText(prompts[use]);
    track("install_copy", { pkg: `agent_${use}` });
  };
  const button = <Button size="xl" variant="outline" className={className} data-kubai-trigger />;
  const name = tr("Ask your agent", "交给 Agent"), lead = tr("Send this prompt to your coding agent.", "复制发给你的编程 Agent");
  const choice = (
    <>
      <Segmented
        fill
        value={use}
        onChange={setUse}
        label={tr("What the icons are for", "图标的用途")}
        options={[
          { value: "product", label: tr("In my app", "接入项目") },
          { value: "slides", label: tr("Slides & docs", "PPT 与文档") },
        ]}
      />
      {/* Both prompts hold their space, so the panel keeps its height between them. */}
      <div className="grid *:[grid-area:1/1]">
        {(Object.keys(prompts) as Use[]).map((key) => (
          <pre key={key} className={cn(card, "px-4 py-3.5 font-mono text-code whitespace-pre-wrap [overflow-wrap:anywhere] [unicode-bidi:plaintext]", key !== use && "invisible")}>
            {prompts[key]}
          </pre>
        ))}
      </div>
    </>
  );
  const copyButton = (
    <Button size="xl" onClick={copy}>
      <CopyIcon data-icon="inline-start" />
      {tr("Copy prompt", "复制提示词")}
    </Button>
  );

  if (phone) {
    return (
      <Drawer>
        <DrawerTrigger render={button}>{name}</DrawerTrigger>
        <DrawerContent>
          <DrawerBody className="flex flex-col gap-4 px-panel pt-5 pb-4">
            <div className="flex flex-col gap-1 pe-10">
              <DrawerTitle className="font-semibold">{name}</DrawerTitle>
              <DrawerDescription>{lead}</DrawerDescription>
            </div>
            {choice}
          </DrawerBody>
          {/* Below the part that scrolls, so a long prompt never pushes the button off the screen. */}
          <div className={cn("grid shrink-0 border-t px-panel pt-4", drawerEnd)}>{copyButton}</div>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog>
      <DialogTrigger render={button}>{name}</DialogTrigger>
      <DialogContent className="gap-0 p-0 sm:max-w-xl">
        <ScrollArea className="max-h-[calc(100dvh-2rem)] rounded-[inherit]" viewClassName="grid gap-4 p-panel [--scrollbar-ends:12px]">
          <DialogHeader>
            <DialogTitle className="text-subheading font-semibold">{name}</DialogTitle>
            <DialogDescription>{lead}</DialogDescription>
          </DialogHeader>
          {choice}
          {copyButton}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
