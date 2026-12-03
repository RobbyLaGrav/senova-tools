var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { FileTrigger } from "react-aria-components"
import { UploadQueue, useFakeUploads, type FakeUploadFile } from "@/components/ui/upload-queue"
import { Button } from "@/components/ui/button"
import { Plus } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Upload Queue",
  description: "A multi-file upload list with per-file progress, speed and time left, pause, resume, cancel, retry and remove, and an overall summary with Pause all and Clear finished.",
  category: "Feedback",
  tags: ["upload", "uploads", "file upload", "progress", "queue", "pause", "resume", "retry", "transfer", "attachments", "eta"],
  agent:
    "Use to show several files uploading at once (media libraries, data imports, attachment trays). It's controlled: pass \`items\` ({ id, name, size, loaded, state, speed?, error?, thumbnail? }) and callbacks onPause, onResume, onCancel, onRetry, onRemove, onPauseAll, onResumeAll, onClearFinished; put your file picker in \`actions\`. States: queued, uploading, paused, done, failed, cancelled. For demos \`const u = useFakeUploads({ initial, shouldFail })\` and \`<UploadQueue {...u.queueProps} />\`. For a single drop target with its own list use FileUpload; for one attachment row use FileItem.",
} satisfies Meta

const MB = 1024 * 1024
const FAILS = "Q3-board-review-final-v7-with-appendix.pptx"

const INITIAL: FakeUploadFile[] = [
  { name: "lisbon-offsite-group-photo.jpg", size: 8.4 * MB },
  { name: FAILS, size: 46 * MB },
  { name: "product-walkthrough-4k-master.mov", size: 182 * MB },
  { name: "customer-interviews-transcripts.zip", size: 64 * MB },
  { name: "brand-guidelines-2026.pdf", size: 12.6 * MB },
]

const SAMPLES: FakeUploadFile[][] = [
  [
    { name: "pricing-experiment-results.csv", size: 2.3 * MB },
    { name: "homepage-hero-retina@2x.png", size: 5.1 * MB },
  ],
  [
    { name: "onboarding-flow-prototype-v3-final.fig", size: 38 * MB },
    { name: "podcast-episode-41-raw.wav", size: 96 * MB },
    { name: "contract-halcyon-signed.pdf", size: 1.4 * MB },
  ],
  [{ name: "release-notes-2.4.md", size: 18 * 1024 }, { name: "app-store-screenshots.zip", size: 27 * MB }],
]

export default function Example() {
  const uploads = useFakeUploads({
    initial: INITIAL,
    concurrency: 2,
    // The board deck drops its connection once; Retry picks up where it stopped.
    shouldFail: (f, attempt) => f.name === FAILS && attempt === 1,
  })
  const sampleIndex = React.useRef(0)
  const picked = React.useRef(false)
  const [hint, setHint] = React.useState<string | null>(null)

  const addSamples = React.useCallback(() => {
    const set = SAMPLES[sampleIndex.current++ % SAMPLES.length]
    uploads.add(set)
    setHint(\`Added \${set.length} sample files\`)
  }, [uploads])

  // When the picker closes without a choice (or can't open, like in a preview), add realistic sample files instead.
  const inputRef = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => {
    const input = inputRef.current
    if (!input) return
    const onCancel = () => addSamples()
    input.addEventListener("cancel", onCancel)
    return () => input.removeEventListener("cancel", onCancel)
  }, [addSamples])

  React.useEffect(() => {
    if (!hint) return
    const id = setTimeout(() => setHint(null), 2500)
    return () => clearTimeout(id)
  }, [hint])

  return (
    <div className="flex w-[640px] max-w-full flex-col gap-2">
      <UploadQueue
        {...uploads.queueProps}
        title="Upload to Brand / Launch assets"
        actions={
          <FileTrigger
            ref={inputRef}
            allowsMultiple
            onSelect={(list) => {
              picked.current = true
              const files = list ? Array.from(list) : []
              if (!files.length) return addSamples()
              uploads.add(files.map((f) => ({ name: f.name, size: f.size || 1024, thumbnail: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined })))
              setHint(\`Added \${files.length} file\${files.length === 1 ? "" : "s"}\`)
            }}
          >
            <Button
              size="xs"
              onPress={() => {
                picked.current = false
                setHint("Choose files in the dialog…")
                // Fallback for browsers without the input "cancel" event: no choice by the time focus returns.
                window.addEventListener("focus", () => window.setTimeout(() => { if (!picked.current) setHint(null) }, 400), { once: true })
              }}
            >
              <Plus /> Select files
            </Button>
          </FileTrigger>
        }
      />
      <p className="h-4 px-1 text-xs text-muted-foreground" aria-live="polite">{hint ?? "Pause, cancel or retry any row. The board deck fails once on purpose."}</p>
    </div>
  )
}
`;export{e as default};