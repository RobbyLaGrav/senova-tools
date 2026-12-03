var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

/**
 * Run \`callback\` every \`delay\` ms. Pass \`null\` as the delay to pause.
 * The latest callback is always called, so state inside it is never stale.
 */
export function useInterval(callback: () => void, delay: number | null) {
  const saved = React.useRef(callback)
  React.useLayoutEffect(() => { saved.current = callback })
  React.useEffect(() => {
    if (delay === null) return
    const id = setInterval(() => saved.current(), delay)
    return () => clearInterval(id)
  }, [delay])
}
`;export{e as default};