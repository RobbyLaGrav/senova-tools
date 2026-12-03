var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import { MarkdownEditor } from "@/components/ui/markdown-editor"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Markdown Editor",
  description: "A markdown textarea with a formatting toolbar that really formats, ⌘B/⌘I/⌘K shortcuts, list continuation, Write/Preview tabs and a word count.",
  category: "Inputs",
  tags: ["markdown", "editor", "rich text", "comment", "toolbar", "preview", "write", "notes"],
  agent: "Use for comments, descriptions, release notes and docs where users know or tolerate markdown. Controlled with \`value\` / \`onChange\`; \`height\` sets the editing area; \`footer\` adds actions next to the word count. Preview renders with Markdown (safe, no raw HTML). For WYSIWYG documents use a dedicated editor; for one-line input use TextField.",
} satisfies Meta

const DRAFT = \`## Release 2.14

We rebuilt **invoice exports** from the ground up. Highlights:

- CSV and PDF exports finish in under 2 seconds
- Exports include _custom fields_ and tax lines
- New \\\`/v2/exports\\\` endpoint for automation

> Heads up: the old export link stops working on January 15.

Read the [migration guide](https://docs.example.com/exports) for details.\`

export default function Example() {
  const [text, setText] = React.useState(DRAFT)
  const [published, setPublished] = React.useState(DRAFT)
  return (
    <div className="w-full max-w-2xl">
      <MarkdownEditor
        aria-label="Release notes"
        value={text}
        onChange={setText}
        height={240}
        footer={
          <div className="flex items-center gap-2">
            {text !== published ? <span className="text-warning">Unpublished changes</span> : <span>Published</span>}
            <Button
              size="xs"
              isDisabled={text === published}
              onPress={() => {
                setPublished(text)
                toast.success("Release notes published", { description: "Visible on the changelog now." })
              }}
            >
              Publish
            </Button>
          </div>
        }
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};