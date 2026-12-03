var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Prose } from "@/components/ui/prose"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Prose",
  description: "Beautiful default styles for any rich HTML or rendered markdown, from headings and tables to code and quotes.",
  category: "Typography",
  tags: ["typography plugin", "article", "rich text", "cms", "markdown", "blog"],
  agent: "Wrap HTML you don't control (CMS, MDX, markdown output) in <Prose>. \`size\` sm/md/lg scales everything; \`fluid\` removes the 68ch measure. For hand-built UI copy use Typography components.",
} satisfies Meta

export default function Example() {
  return (
    <Prose className="mx-auto py-2">
      <h1>Release 4.2: Faster builds, fewer surprises</h1>
      <p>
        This release focuses on the everyday loop. Incremental builds are <strong>up to 3× faster</strong>, cache hits are
        visible in the CLI, and the new <code>--explain</code> flag tells you <em>why</em> a step re-ran. Read the{" "}
        <a href="#migration">migration notes</a> before upgrading.
      </p>
      <h2>Highlights</h2>
      <ul>
        <li>Remote cache now shared across branches by default.</li>
        <li>
          Parallel test sharding, configured per package:
          <ul>
            <li><code>shards: auto</code> picks a count from history.</li>
            <li>Flaky tests are retried once and reported.</li>
          </ul>
        </li>
        <li>Press <kbd>⌘</kbd> <kbd>K</kbd> in the dashboard to jump to any build.</li>
      </ul>
      <h3 id="migration">Migration</h3>
      <ol>
        <li>Upgrade the CLI.</li>
        <li>Run the codemod and commit the result.</li>
      </ol>
      <pre><code>{\`npm i -g @fieldnote/cli@4.2
fieldnote migrate --to 4.2 --write\`}</code></pre>
      <blockquote>
        <p>“Our CI bill dropped by a third the week we turned on the shared cache.” — Platform team, Halcyon</p>
      </blockquote>
      <table>
        <thead>
          <tr><th>Project</th><th>4.1</th><th>4.2</th><th>Change</th></tr>
        </thead>
        <tbody>
          <tr><td>web-app</td><td>4m 12s</td><td>1m 31s</td><td>−64%</td></tr>
          <tr><td>api</td><td>2m 48s</td><td>1m 05s</td><td>−61%</td></tr>
          <tr><td>design-system</td><td>58s</td><td>22s</td><td>−62%</td></tr>
        </tbody>
      </table>
      <hr />
      <p>Questions? Reply on the <a href="#forum">community forum</a> or reach us at <mark>support@fieldnote.dev</mark>.</p>
    </Prose>
  )
}
`;export{e as default};