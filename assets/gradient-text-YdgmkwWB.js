var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { GradientText } from "@/components/ui/gradient-text"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Gradient Text",
  description: "Text filled with a slowly panning gradient built from theme tokens, for the one word that matters.",
  category: "Typography",
  tags: ["gradient", "hero", "headline", "animated text", "shine"],
  agent: "Wrap one to three words of a headline. gradient: brand (default), aurora, sunset, ocean, mono. animate={false} for a static fill; speed sets seconds per pan. Avoid for body text.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <h2 className="max-w-2xl text-balance text-5xl font-semibold leading-[1.05] tracking-tight">
        Design systems that <GradientText>ship themselves</GradientText>
      </h2>
      <p className="font-display text-4xl">
        Made for <GradientText gradient="aurora" speed={6}>curious</GradientText> teams
      </p>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-2xl font-semibold tracking-tight">
        <GradientText gradient="sunset">Sunset</GradientText>
        <GradientText gradient="ocean">Ocean</GradientText>
        <GradientText gradient="mono">Mono</GradientText>
        <GradientText animate={false}>Static</GradientText>
      </div>
    </div>
  )
}
`;export{e as default};