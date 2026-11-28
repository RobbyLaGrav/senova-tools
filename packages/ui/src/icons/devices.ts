// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

const CLOUD = "M7.5 18h9.5a3.75 3.75 0 0 0 .4-7.5 5.5 5.5 0 0 0-10.5-1A4.25 4.25 0 0 0 7.5 18z"
const CAMERA = "M3 9a2.5 2.5 0 0 1 2.5-2.5h2l1.4-2a1.5 1.5 0 0 1 1.2-.6h3.8a1.5 1.5 0 0 1 1.2.6l1.4 2h2A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"
const BATTERY = '<rect data-duo x="2.5" y="7" width="16.5" height="10" rx="2.5"/><rect x="2.5" y="7" width="16.5" height="10" rx="2.5"/><path d="M21.5 10.5v3"/>'
const SCAN = '<path d="M3.5 8V6A2.5 2.5 0 0 1 6 3.5h2"/><path d="M16 3.5h2A2.5 2.5 0 0 1 20.5 6v2"/><path d="M20.5 16v2a2.5 2.5 0 0 1-2.5 2.5h-2"/><path d="M8 20.5H6A2.5 2.5 0 0 1 3.5 18v-2"/>'

const duo = (d: string) => `<path data-duo d="${d}"/><path d="${d}"/>`

export default {
  category: "Devices",
  icons: {
    // Screens and hardware
    "monitor": { tags: ["display", "screen", "desktop", "computer"], body: '<rect data-duo x="2.5" y="3.5" width="19" height="13" rx="2.5"/><rect x="2.5" y="3.5" width="19" height="13" rx="2.5"/><path d="M12 16.5v4"/><path d="M8 20.5h8"/>' },
    "monitor-smartphone": { tags: ["responsive", "devices", "desktop and mobile", "cross platform"], body: '<path data-duo d="M5 3.5h12A2.5 2.5 0 0 1 19.5 6v10.5H5A2.5 2.5 0 0 1 2.5 14V6A2.5 2.5 0 0 1 5 3.5z"/><path d="M13 16.5H5A2.5 2.5 0 0 1 2.5 14V6A2.5 2.5 0 0 1 5 3.5h12A2.5 2.5 0 0 1 19.5 6v1.5"/><path d="M8.5 17v3.5"/><path d="M5.5 20.5h6"/><rect data-duo x="15" y="10.5" width="6.5" height="10" rx="1.75"/><rect x="15" y="10.5" width="6.5" height="10" rx="1.75"/>' },
    "smartphone": { tags: ["phone", "mobile", "cell", "device", "iphone"], body: '<rect data-duo x="6" y="2.5" width="12" height="19" rx="3"/><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>' },
    "tablet": { tags: ["ipad", "device", "mobile", "touch"], body: '<rect data-duo x="4" y="2.5" width="16" height="19" rx="3"/><rect x="4" y="2.5" width="16" height="19" rx="3"/><circle data-fill cx="12" cy="18" r="1"/>' },
    "laptop": { tags: ["computer", "notebook", "macbook", "device"], body: '<path data-duo d="M7 4h10a2 2 0 0 1 2 2v9H5V6a2 2 0 0 1 2-2z"/><path d="M5 15V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v9"/><path data-duo d="M4 15h16l1.4 3.3a.9.9 0 0 1-.8 1.2H3.4a.9.9 0 0 1-.8-1.2z"/><path d="M4 15h16l1.4 3.3a.9.9 0 0 1-.8 1.2H3.4a.9.9 0 0 1-.8-1.2z"/>' },
    "watch": { tags: ["smartwatch", "wearable", "time", "clock"], body: '<rect data-duo x="6" y="6" width="12" height="12" rx="3.5"/><rect x="6" y="6" width="12" height="12" rx="3.5"/><path d="M9 6l.6-2.6a1 1 0 0 1 1-.9h2.8a1 1 0 0 1 1 .9L15 6"/><path d="M9 18l.6 2.6a1 1 0 0 0 1 .9h2.8a1 1 0 0 0 1-.9L15 18"/><path d="M12 9.5V12l1.5 1"/>' },
    "tv": { tags: ["television", "screen", "display", "media"], body: '<rect data-duo x="2.5" y="6.5" width="19" height="13" rx="2.5"/><rect x="2.5" y="6.5" width="19" height="13" rx="2.5"/><path d="m8 2.5 4 4 4-4"/>' },
    "mouse": { tags: ["pointer device", "click", "input", "peripheral"], body: '<rect data-duo x="6" y="3" width="12" height="18" rx="6"/><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v3.5"/>' },
    "gamepad": { tags: ["controller", "game", "console", "joystick", "play"], body: duo("M8 7h8a4.5 4.5 0 0 1 4.4 3.6l.8 4.2a2.5 2.5 0 0 1-4.3 2.2l-2-2.5H9.1l-2 2.5a2.5 2.5 0 0 1-4.3-2.2l.8-4.2A4.5 4.5 0 0 1 8 7z") + '<path d="M8 9v3.5"/><path d="M6.25 10.75h3.5"/><circle data-fill cx="15.25" cy="9.75" r="1"/><circle data-fill cx="17.25" cy="11.75" r="1"/>' },
    "camera": { tags: ["photo", "picture", "image", "snapshot"], body: `${duo(CAMERA)}<circle cx="12" cy="13" r="3.5"/>` },
    "camera-off": { tags: ["no camera", "camera disabled", "privacy", "photo off"], body: `<path data-duo d="${CAMERA}"/><path d="M8.9 4.5a1.5 1.5 0 0 1 1.2-.6h3.8a1.5 1.5 0 0 1 1.2.6l1.4 2h2A2.5 2.5 0 0 1 21 9v8"/><path d="M3 9v8.5A2.5 2.5 0 0 0 5.5 20h11"/><path d="M12.85 16.4A3.5 3.5 0 0 1 8.6 12.15"/><path d="M13.28 9.74a3.5 3.5 0 0 1 1.98 1.98"/><path d="m3.5 3.5 17 17"/>` },
    "speaker": { tags: ["audio", "sound", "music", "hifi"], body: '<rect data-duo x="5" y="3" width="14" height="18" rx="3"/><rect x="5" y="3" width="14" height="18" rx="3"/><circle cx="12" cy="14" r="3.5"/><circle data-fill cx="12" cy="7.5" r="1"/>' },

    // Infrastructure
    "server": { tags: ["hosting", "backend", "rack", "infrastructure"], body: '<rect data-duo x="3" y="3.5" width="18" height="7.5" rx="2.5"/><rect data-duo x="3" y="13" width="18" height="7.5" rx="2.5"/><rect x="3" y="3.5" width="18" height="7.5" rx="2.5"/><rect x="3" y="13" width="18" height="7.5" rx="2.5"/><circle data-fill cx="7" cy="7.25" r="1"/><circle data-fill cx="7" cy="16.75" r="1"/>' },
    "hard-drive": { tags: ["storage", "disk", "hdd", "ssd", "drive"], body: '<rect data-duo x="3" y="4.5" width="18" height="15" rx="3"/><rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M3 13h18"/><circle data-fill cx="7" cy="16.25" r="1"/><path d="M11 16.25h6"/>' },
    "router": { tags: ["network", "modem", "wireless", "internet"], body: '<rect data-duo x="2.5" y="12.5" width="19" height="8" rx="2.5"/><rect x="2.5" y="12.5" width="19" height="8" rx="2.5"/><path d="M12 12.5V10"/><path d="M9.2 7.6a4 4 0 0 1 5.6 0"/><path d="M6.5 4.9a7.8 7.8 0 0 1 11 0"/><circle data-fill cx="6.5" cy="16.5" r="1"/><circle data-fill cx="10" cy="16.5" r="1"/>' },
    "cpu": { tags: ["processor", "chip", "hardware", "compute"], body: '<rect data-duo x="5.5" y="5.5" width="13" height="13" rx="2.5"/><rect x="5.5" y="5.5" width="13" height="13" rx="2.5"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9.5 2.5v3M14.5 2.5v3M9.5 18.5v3M14.5 18.5v3M2.5 9.5h3M2.5 14.5h3M18.5 9.5h3M18.5 14.5h3"/>' },
    "database": { tags: ["storage", "db", "sql", "data", "records"], body: '<path data-duo d="M4.5 6c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3v12c0 1.7-3.4 3-7.5 3s-7.5-1.3-7.5-3z"/><ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>' },
    "network": { tags: ["topology", "hierarchy", "nodes", "lan", "infrastructure"], body: '<rect data-duo x="9" y="3" width="6" height="5" rx="1.5"/><rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/>' },
    "globe": { tags: ["world", "internet", "web", "earth", "international"], body: '<circle data-duo cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 3c-2.4 2.4-3.6 5.4-3.6 9s1.2 6.6 3.6 9c2.4-2.4 3.6-5.4 3.6-9S14.4 5.4 12 3z"/><path d="M3 12h18"/>' },
    "globe-2": { tags: ["world", "earth", "region", "language", "website"], body: '<circle data-duo cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.8 8.5h16.4"/><path d="M3.8 15.5h16.4"/>' },
    "plug": { tags: ["power", "integration", "connect", "plugin", "electric"], body: duo("M6 7.5h12V11a6 6 0 0 1-12 0z") + '<path d="M9 3v4.5"/><path d="M15 3v4.5"/><path d="M12 17v4.5"/>' },
    "webhook": { tags: ["api", "callback", "integration", "event", "trigger"], body: '<circle data-duo cx="12" cy="6" r="2.5"/><circle cx="12" cy="6" r="2.5"/><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/><path d="M13.4 8.1 17.1 15"/><path d="M8 17.5h8"/><path d="M4.2 15.2C3.8 10.8 6.3 7 9.6 6.1"/>' },
    "terminal": { tags: ["console", "command line", "shell", "cli", "code"], body: '<rect data-duo x="2.5" y="4" width="19" height="16" rx="2.5"/><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="m7 9.5 3 2.5-3 2.5"/><path d="M12.5 15H17"/>' },
    "bot": { tags: ["robot", "ai", "assistant", "automation", "chatbot"], body: '<rect data-duo x="4" y="8" width="16" height="12" rx="3"/><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V5.5"/><circle data-fill cx="12" cy="4.25" r="1.25"/><circle data-fill cx="9" cy="13.5" r="1.25"/><circle data-fill cx="15" cy="13.5" r="1.25"/><path d="M2.5 12.5v3.5M21.5 12.5v3.5"/>' },

    // Connectivity
    "wifi": { tags: ["wireless", "internet", "network", "connection"], body: '<path d="M3 8.5a12.7 12.7 0 0 1 18 0"/><path d="M6 11.5a8.5 8.5 0 0 1 12 0"/><path d="M8.8 14.3a4.5 4.5 0 0 1 6.4 0"/><circle data-fill cx="12" cy="17.5" r="1.2"/>' },
    "wifi-off": { tags: ["offline", "no connection", "disconnected", "no internet"], body: '<path d="M3.02 8.48A12.7 12.7 0 0 1 4.01 7.59M8.77 5.18A12.7 12.7 0 0 1 20.98 8.48"/><path d="M5.99 11.45A8.5 8.5 0 0 1 7 10.58M12.52 8.98A8.5 8.5 0 0 1 18.01 11.45"/><path d="M8.82 14.28a4.5 4.5 0 0 1 1.1-.81"/><circle data-fill cx="12" cy="17.5" r="1.2"/><path d="m3.5 3.5 17 17"/>' },
    "bluetooth": { tags: ["wireless", "pairing", "connect", "device"], body: '<path d="m7 7.5 10 9-5 4.5V3l5 4.5-10 9"/>' },
    "nfc": { tags: ["contactless", "tap to pay", "rfid", "wireless payment"], body: '<path d="M5 9a4 4 0 0 1 0 6"/><path d="M8.5 7a7 7 0 0 1 0 10"/><path d="M12 5a10 10 0 0 1 0 14"/><path d="M15.5 3a13 13 0 0 1 0 18"/>' },
    "radio-tower": { tags: ["antenna", "broadcast", "transmitter", "signal", "cell tower"], body: '<circle data-duo cx="12" cy="8" r="1.75"/><circle cx="12" cy="8" r="1.75"/><path d="M8.3 4.3a5.2 5.2 0 0 0 0 7.4M15.7 4.3a5.2 5.2 0 0 1 0 7.4"/><path d="M5.5 2.5a8.5 8.5 0 0 0 0 11M18.5 2.5a8.5 8.5 0 0 1 0 11"/><path d="M10.8 10.5 8 21M13.2 10.5 16 21"/>' },
    "signal": { tags: ["reception", "cellular", "bars", "strength", "network"], body: '<path d="M5 18v-3"/><path d="M9.67 18v-6"/><path d="M14.33 18V9"/><path d="M19 18V6"/>' },
    "sim-card": { tags: ["mobile", "carrier", "esim", "cellular"], body: duo("M7.5 3h6.5l4.5 4.5v11a2.5 2.5 0 0 1-2.5 2.5h-8.5A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3z") + '<rect x="8.5" y="11" width="6.5" height="6.5" rx="1.5"/><path d="M8.5 14.25h6.5"/>' },
    "usb": { tags: ["port", "cable", "connector", "flash drive"], body: '<path d="M12 18V5"/><path d="m9.75 6.5 2.25-3 2.25 3"/><path d="M12 16.5 8.6 14.3a1 1 0 0 1-.6-.9V11.5"/><path d="M12 14l3.4-2a1 1 0 0 0 .6-.9V10"/><circle cx="8" cy="10" r="1.5"/><rect x="14.75" y="6.5" width="2.5" height="2.5" rx=".6"/><circle data-fill cx="12" cy="19.5" r="1.75"/>' },

    // Power
    "battery": { tags: ["power", "charge", "energy", "empty"], body: BATTERY },
    "battery-low": { tags: ["power low", "charge", "energy", "warning"], body: `${BATTERY}<path d="M6 10.5v3"/>` },
    "battery-full": { tags: ["power", "charged", "energy", "full"], body: `${BATTERY}<path d="M6 10.5v3"/><path d="M9.5 10.5v3"/><path d="M13 10.5v3"/>` },
    "battery-charging": { tags: ["charging", "power", "plugged in", "energy"], body: `${BATTERY}<path d="m11.5 9-2.2 3h3l-2.2 3"/>` },

    // Cloud
    "cloud": { tags: ["hosting", "storage", "saas", "online"], body: duo(CLOUD) },
    "cloud-upload": { tags: ["upload", "backup", "sync", "save online"], body: `<path data-duo d="${CLOUD}"/><path d="M15.5 18h1.5a3.75 3.75 0 0 0 .4-7.5 5.5 5.5 0 0 0-10.5-1A4.25 4.25 0 0 0 7.5 18h1"/><path d="M12 21v-8.5"/><path d="m9 15.5 3-3 3 3"/>` },
    "cloud-download": { tags: ["download", "restore", "sync", "fetch"], body: `<path data-duo d="${CLOUD}"/><path d="M15.5 18h1.5a3.75 3.75 0 0 0 .4-7.5 5.5 5.5 0 0 0-10.5-1A4.25 4.25 0 0 0 7.5 18h1"/><path d="M12 12v8.5"/><path d="m9 17.5 3 3 3-3"/>` },
    "cloud-check": { tags: ["synced", "saved", "backed up", "uploaded"], body: `${duo(CLOUD)}<path d="m9.5 13.5 2 2 3.5-3.5"/>` },

    // Scanning
    "qr-code": { tags: ["scan", "barcode", "link", "share", "code"], body: '<rect data-duo x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect data-duo x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect data-duo x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><path d="M14 14h3.5v3.5"/><path d="M20.5 17.5v3h-3"/><circle data-fill cx="14.5" cy="20" r="1"/><circle data-fill cx="20" cy="14.5" r="1"/>' },
    "scan": { tags: ["scanner", "capture", "frame", "focus"], body: `${SCAN}<path d="M7.5 12h9"/>` },
    "barcode": { tags: ["scan", "product", "sku", "inventory"], body: '<path d="M5 5v14"/><path d="M8.5 5v10"/><path d="M12 5v14"/><path d="M15.5 5v10"/><path d="M19 5v14"/>' },
  },
} satisfies IconSet
