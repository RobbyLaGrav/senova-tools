var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { HStack, Spacer, Stack, VStack } from "@/components/ui/stack"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Stack",
  description: "Flexbox layout primitives (Stack, HStack, VStack, Spacer) with gap, align, justify, wrap and a responsive direction.",
  category: "Layout",
  tags: ["stack", "flex", "hstack", "vstack", "spacer", "layout primitive"],
  agent: "Use instead of ad-hoc flex classes for readable layout code. VStack (column) and HStack (row, centred) take gap (0-16 on the 4px scale), align, justify, wrap. direction='responsive' stacks on mobile and goes row from sm. Spacer pushes siblings apart. For grids use AutoGrid.",
} satisfies Meta

const Box = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={\`rounded-md border border-dashed border-primary/40 bg-primary/5 px-3 py-2 text-xs font-medium text-primary \${className}\`}>{children}</div>
)

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl gap-6 @2xl:grid-cols-2">
      <VStack gap={3} className="rounded-xl border bg-card p-5">
        <div className="text-xs font-medium text-muted-foreground">VStack gap=3</div>
        <Box>Account details</Box>
        <Box>Notification preferences</Box>
        <Box>Danger zone</Box>
      </VStack>
      <VStack gap={4} className="rounded-xl border bg-card p-5">
        <div className="text-xs font-medium text-muted-foreground">HStack + Spacer</div>
        <HStack gap={3}>
          <Avatar name="Priya Raman" size="sm" />
          <VStack gap={0}>
            <span className="text-sm font-medium">Priya Raman</span>
            <span className="text-xs text-muted-foreground">priya@fieldnote.app</span>
          </VStack>
          <Spacer />
          <Badge variant="soft">Admin</Badge>
        </HStack>
        <div className="text-xs font-medium text-muted-foreground">HStack wrap justify=end</div>
        <HStack gap={2} wrap justify="end">
          <Button variant="ghost" size="sm" onPress={() => toast("Changes discarded", { description: "Your post is back to the last saved draft." })}>Cancel</Button>
          <Button variant="outline" size="sm" onPress={() => toast.success("Draft saved", { description: "Saved just now. Only you can see it." })}>Save draft</Button>
          <Button size="sm" onPress={() => toast.success("Published", { description: "Your post is live for the whole workspace." })}>Publish</Button>
        </HStack>
      </VStack>
      <VStack gap={3} className="rounded-xl border bg-card p-5 @2xl:col-span-2">
        <div className="text-xs font-medium text-muted-foreground">Stack direction=&quot;responsive&quot; · column on phones, row from sm</div>
        <Stack direction="responsive" gap={3} align="stretch">
          <Box className="flex-1">Starter · $0</Box>
          <Box className="flex-1">Team · $12 per seat</Box>
          <Box className="flex-1">Business · $24 per seat</Box>
        </Stack>
      </VStack>
      <Toaster />
    </div>
  )
}
`;export{e as default};