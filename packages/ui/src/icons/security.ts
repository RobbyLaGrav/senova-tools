// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

const SHIELD = "M12 3 18.9 5.6a1 1 0 0 1 .6.9V11c0 4.5-3 8.2-7.5 10C7.5 19.2 4.5 15.5 4.5 11V6.5a1 1 0 0 1 .6-.9z"
const LOCK_BODY = '<rect data-duo x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/>'
const SCAN = '<path d="M3.5 8V6A2.5 2.5 0 0 1 6 3.5h2"/><path d="M16 3.5h2A2.5 2.5 0 0 1 20.5 6v2"/><path d="M20.5 16v2a2.5 2.5 0 0 1-2.5 2.5h-2"/><path d="M8 20.5H6A2.5 2.5 0 0 1 3.5 18v-2"/>'

const duo = (d: string) => `<path data-duo d="${d}"/><path d="${d}"/>`

export default {
  category: "Security",
  icons: {
    // Locks and keys
    "lock": { tags: ["secure", "private", "locked", "password", "protected"], body: `${LOCK_BODY}<path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle data-fill cx="12" cy="15.75" r="1.25"/>` },
    "lock-keyhole": { tags: ["secure", "locked", "encryption", "private"], body: `${LOCK_BODY}<path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="14.75" r="1.5"/><path d="M12 16.25v1.75"/>` },
    "lock-open": { tags: ["unlocked", "open", "unsecure", "access"], body: `${LOCK_BODY}<path d="M8 10.5V7.5a4 4 0 0 1 7.75-1.4"/><circle data-fill cx="12" cy="15.75" r="1.25"/>` },
    "unlock": { tags: ["unlocked", "release", "open", "decrypt"], body: `${LOCK_BODY}<path d="M8 10.5V6.5a4 4 0 0 1 8 0V8"/><circle data-fill cx="12" cy="15.75" r="1.25"/>` },
    "key": { tags: ["password", "access", "credentials", "login"], body: '<circle data-duo cx="7.5" cy="12" r="4.5"/><circle cx="7.5" cy="12" r="4.5"/><path d="M12 12h9"/><path d="M18 12v3"/><path d="M21 12v2.5"/><circle data-fill cx="7.5" cy="12" r="1.25"/>' },
    "key-round": { tags: ["password", "api key", "access", "credentials", "token"], body: '<circle data-duo cx="8.5" cy="15.5" r="4.5"/><circle cx="8.5" cy="15.5" r="4.5"/><path d="m11.7 12.3 8.3-8.3"/><path d="m17.5 6.5 2 2"/><path d="m15 9 1.5 1.5"/><circle data-fill cx="7.5" cy="16.5" r="1.2"/>' },
    "rectangle-ellipsis": { tags: ["password", "pin", "input", "masked", "secret"], body: '<rect data-duo x="2.5" y="7" width="19" height="10" rx="3"/><rect x="2.5" y="7" width="19" height="10" rx="3"/><circle data-fill cx="7.5" cy="12" r="1.1"/><circle data-fill cx="12" cy="12" r="1.1"/><circle data-fill cx="16.5" cy="12" r="1.1"/>' },
    "vault": { tags: ["safe", "secure storage", "secrets", "bank"], body: '<rect data-duo x="3" y="3" width="18" height="16" rx="2.5"/><rect x="3" y="3" width="18" height="16" rx="2.5"/><circle cx="12" cy="11" r="4"/><circle data-fill cx="12" cy="11" r="1.1"/><path d="M6.5 19v2M17.5 19v2"/>' },

    // Shields
    "shield": { tags: ["security", "protection", "safe", "defense"], body: duo(SHIELD) },
    "shield-check": { tags: ["secure", "verified", "protected", "trusted", "safe"], body: `${duo(SHIELD)}<path d="m8.75 12 2.25 2.25 4.25-4.5"/>` },
    "shield-alert": { tags: ["warning", "threat", "vulnerability", "risk"], body: `${duo(SHIELD)}<path d="M12 7.5v5"/><circle data-fill cx="12" cy="16" r="1.1"/>` },
    "shield-x": { tags: ["blocked", "insecure", "denied", "threat"], body: `${duo(SHIELD)}<path d="m9.5 9.5 5 5"/><path d="m14.5 9.5-5 5"/>` },
    "shield-off": { tags: ["unprotected", "disabled", "insecure", "no security"], body: `<path data-duo d="${SHIELD}"/><path d="M8 4.5 12 3l6.9 2.6a1 1 0 0 1 .6.9V11c0 1.5-.3 2.9-.9 4.15"/><path d="M15.39 19.07C14.4 19.84 13.26 20.5 12 21 7.5 19.2 4.5 15.5 4.5 11V8"/><path d="m3.5 3.5 17 17"/>` },
    "shield-user": { tags: ["admin", "guard", "account security", "privacy"], body: `${duo(SHIELD)}<circle cx="12" cy="9.5" r="2.25"/><path d="M8.2 16.5c.8-1.6 2.2-2.5 3.8-2.5s3 .9 3.8 2.5"/>` },
    "shield-half": { tags: ["security", "partial", "protection level", "privacy"], body: `${duo(SHIELD)}<path d="M12 3v18"/>` },
    "user-lock": { tags: ["private account", "locked user", "restricted", "permissions"], body: '<circle data-duo cx="10" cy="7.5" r="3.5"/><circle cx="10" cy="7.5" r="3.5"/><path d="M3.5 20.5V20A5.5 5.5 0 0 1 9 14.5h2.5a5 5 0 0 1 2 .4"/><rect data-duo x="15" y="16.5" width="6.5" height="5" rx="1.5"/><rect x="15" y="16.5" width="6.5" height="5" rx="1.5"/><path d="M16.75 16.5v-1.25a1.5 1.5 0 0 1 3 0v1.25"/>' },
    "globe-lock": { tags: ["secure web", "vpn", "ssl", "private network", "https"], body: '<circle data-duo cx="10.5" cy="10.5" r="7.5"/><path d="M17.74 12.44A7.5 7.5 0 1 0 12.44 17.74"/><ellipse cx="10.5" cy="10.5" rx="3" ry="7.5"/><path d="M3 10.5h15"/><rect x="15" y="16.5" width="6.5" height="5" rx="1.5"/><path d="M16.75 16.5v-1.25a1.5 1.5 0 0 1 3 0v1.25"/>' },

    // Identity and monitoring
    "fingerprint": { tags: ["biometric", "touch id", "identity", "authentication"], body: '<path d="M12 13v2c0 2 .5 3.8 1.5 5.5"/><path d="M8.5 18.5c-.3-1-.5-2.2-.5-3.5v-2a4 4 0 0 1 8 0v2c0 1.5.2 2.9.6 4.2"/><path d="M5.5 16.5c-.3-.9-.5-1.9-.5-3V13a7 7 0 0 1 14 0v1.5"/><path d="M6 5a10 10 0 0 1 12 0"/>' },
    "scan-eye": { tags: ["preview", "inspect", "monitor", "visibility", "watch"], body: `${SCAN}<path data-duo d="M7 12s1.8-3.5 5-3.5 5 3.5 5 3.5-1.8 3.5-5 3.5S7 12 7 12z"/><path d="M7 12s1.8-3.5 5-3.5 5 3.5 5 3.5-1.8 3.5-5 3.5S7 12 7 12z"/><circle data-fill cx="12" cy="12" r="1.25"/>` },
    "scan-face": { tags: ["face id", "biometric", "recognition", "identity"], body: `${SCAN}<path d="M9 9v1.5M15 9v1.5"/><path d="M9 14.5a4 4 0 0 0 6 0"/>` },
    "siren": { tags: ["alarm", "emergency", "incident", "alert", "urgent"], body: '<path data-duo d="M6 18v-5.5a6 6 0 0 1 12 0V18z"/><path d="M6 18v-5.5a6 6 0 0 1 12 0V18"/><rect x="3.5" y="18" width="17" height="3" rx="1.5"/><path d="M9.5 12.5a2.5 2.5 0 0 1 2.5-2.5"/><path d="M12 2v1.5M4.5 5l1.2 1.2M19.5 5l-1.2 1.2"/>' },
    "cctv": { tags: ["surveillance", "security camera", "monitoring", "camera"], body: duo("M3 8.2 15.6 4.8l1.6 6-12.6 3.4z") + '<path d="M14 11.7l1.2 4.3h5.3"/><path d="M20.5 13v6"/><circle data-fill cx="6.4" cy="10.6" r="1"/>' },
  },
} satisfies IconSet
