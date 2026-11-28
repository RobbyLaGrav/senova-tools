// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

const CARD = '<rect data-duo x="2.5" y="5" width="19" height="14" rx="2.5"/><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19"/>'
const S_SMALL = "M14.8 9.1c-.6-.7-1.6-1.1-2.8-1.1-1.6 0-2.8.8-2.8 2 0 2.6 5.6 1.4 5.6 4 0 1.2-1.2 2-2.8 2-1.3 0-2.3-.4-3-1.2"
const ROSETTE = "M12 4.2A3.4 3.4 0 0 1 17.52 6.48 3.4 3.4 0 0 1 19.8 12 3.4 3.4 0 0 1 17.52 17.52 3.4 3.4 0 0 1 12 19.8 3.4 3.4 0 0 1 6.48 17.52 3.4 3.4 0 0 1 4.2 12 3.4 3.4 0 0 1 6.48 6.48 3.4 3.4 0 0 1 12 4.2z"
const RING = '<circle data-duo cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/>'

export default {
  category: "Finance",
  icons: {
    "credit-card": { tags: ["card", "payment", "debit", "pay", "checkout", "billing"], body: `${CARD}<path d="M6 15h4"/>` },
    "credit-card-check": { tags: ["payment successful", "card verified", "paid", "approved"], body: `${CARD}<path d="M6 15h3.5"/><path d="m14.5 14.5 1.8 1.8 3.2-3.2"/>` },
    "credit-card-x": { tags: ["declined", "payment failed", "card rejected", "remove card"], body: `${CARD}<path d="M6 15h3.5"/><path d="m15 13.5 3.5 3.5M18.5 13.5 15 17"/>` },
    "contactless": { tags: ["tap to pay", "nfc", "wireless payment", "contactless card"], body: '<path d="M8.2 9.75a3.5 3.5 0 0 1 0 4.5"/><path d="M10.9 7.5a7 7 0 0 1 0 9"/><path d="M13.5 5.25a10.5 10.5 0 0 1 0 13.5"/><path d="M16.2 3a14 14 0 0 1 0 18"/>' },
    "dollar-sign": { tags: ["usd", "money", "currency", "price", "cash"], body: '<path d="M16.5 7.2C15.6 6.1 14 5.5 12.2 5.5 9.6 5.5 7.8 6.8 7.8 8.8c0 4.4 8.6 2.6 8.6 6.6 0 1.9-1.9 3.1-4.4 3.1-2 0-3.6-.7-4.6-1.9"/><path d="M12 3v2.5M12 18.5V21"/>' },
    "circle-dollar-sign": { tags: ["money", "usd", "payment", "price", "coin", "revenue"], body: `${RING}<path d="${S_SMALL}"/><path d="M12 6.2V8M12 16v1.8"/>` },
    "badge-dollar-sign": { tags: ["price", "paid", "sale", "deal", "verified payment"], body: `<path data-duo d="${ROSETTE}"/><path d="${ROSETTE}"/><path d="${S_SMALL}"/><path d="M12 6.7V8M12 16v1.3"/>` },
    "euro": { tags: ["eur", "currency", "money", "europe", "price"], body: '<path d="M18.2 7a6.5 6.5 0 1 0 0 10"/><path d="M5.5 10.5h8M5.5 13.5h8"/>' },
    "circle-euro": { tags: ["eur", "money", "coin", "payment", "currency"], body: `${RING}<path d="M16.4 8.55a4.5 4.5 0 1 0 0 6.9"/><path d="M7.5 10.5h5M7.5 13.5h5"/>` },
    "pound-sterling": { tags: ["gbp", "currency", "money", "uk", "price"], body: '<path d="M16.5 7.5a3.8 3.8 0 0 0-7 2V15c0 2-.8 3.6-2.5 4.5h10.5"/><path d="M7 12.5h7"/>' },
    "japanese-yen": { tags: ["jpy", "yen", "currency", "money", "yuan"], body: '<path d="M6.5 4.5 12 12l5.5-7.5"/><path d="M12 12v8"/><path d="M8 12.5h8M8 16h8"/>' },
    "indian-rupee": { tags: ["inr", "rupee", "currency", "money", "india"], body: '<path d="M7 4.5h10M7 8.5h10"/><path d="M10 4.5c2.5 0 4 1.6 4 4s-1.5 4-4 4H7.5L15 19.5"/>' },
    "coins": { tags: ["money", "cash", "change", "savings", "stack", "payment"], body: '<path data-duo d="M3 6a4.75 2 0 0 1 9.5 0v12a4.75 2 0 0 1-9.5 0z"/><path data-duo d="M14 10a3.5 2 0 0 1 7 0v8a3.5 2 0 0 1-7 0z"/><ellipse cx="7.75" cy="6" rx="4.75" ry="2"/><path d="M3 6v12a4.75 2 0 0 0 9.5 0V6"/><ellipse cx="17.5" cy="10" rx="3.5" ry="2"/><path d="M14 10v8a3.5 2 0 0 0 7 0v-8"/><path d="M3 10a4.75 2 0 0 0 9.5 0M3 14a4.75 2 0 0 0 9.5 0M14 14a3.5 2 0 0 0 7 0"/>' },
    "banknote": { tags: ["cash", "money", "bill", "note", "payment"], body: '<rect data-duo x="2.5" y="6" width="19" height="12" rx="2.5"/><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><circle data-fill cx="6" cy="12" r="1"/><circle data-fill cx="18" cy="12" r="1"/>' },
    "banknotes": { tags: ["cash", "money", "bills", "payout", "stack of notes"], body: '<rect data-duo x="2.5" y="8.5" width="16" height="10" rx="2.5"/><rect x="2.5" y="8.5" width="16" height="10" rx="2.5"/><path d="M5.5 6h13A2.5 2.5 0 0 1 21 8.5v7"/><circle cx="10.5" cy="13.5" r="2.2"/>' },
    "wallet": { tags: ["purse", "money", "payment", "balance", "funds"], body: '<rect data-duo x="3" y="6.5" width="18" height="13.5" rx="2.5"/><rect x="3" y="6.5" width="18" height="13.5" rx="2.5"/><path d="M5.5 6.5 15.2 3.6a1.5 1.5 0 0 1 1.9 1.4v1.5"/><path d="M21 11h-3.5a2 2 0 0 0 0 4H21"/><circle data-fill cx="17.6" cy="13" r=".9"/>' },
    "wallet-cards": { tags: ["wallet", "cards", "payment methods", "billing", "purse"], body: '<rect data-duo x="3" y="8" width="18" height="12" rx="2.5"/><path d="M5.5 8V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2"/><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M21 12h-3.5a2 2 0 0 0 0 4H21"/>' },
    "piggy-bank": { tags: ["savings", "save money", "deposit", "budget", "fund"], body: '<path data-duo d="M5 15.5c-1-1-1.5-2.2-1.5-3.5 0-3.6 3.6-6.5 8-6.5 2.5 0 4.6.8 6 2.2l1.8-.7v2.8c.6.6 1 1.3 1.2 2.2h.5v3h-1c-.5 1.2-1.4 2.2-2.5 2.9V20h-3v-1c-.9.2-1.7.3-2.5.3s-1.6-.1-2.5-.3v1h-3v-2.5c-.6-.6-1.1-1.3-1.5-2z"/><path d="M5 15.5c-1-1-1.5-2.2-1.5-3.5 0-3.6 3.6-6.5 8-6.5 2.5 0 4.6.8 6 2.2l1.8-.7v2.8c.6.6 1 1.3 1.2 2.2h.5v3h-1c-.5 1.2-1.4 2.2-2.5 2.9V20h-3v-1c-.9.2-1.7.3-2.5.3s-1.6-.1-2.5-.3v1h-3v-2.5c-.6-.6-1.1-1.3-1.5-2z"/><path d="M9.5 9h3.5"/><circle data-fill cx="16.8" cy="11.2" r=".9"/>' },
    "landmark": { tags: ["bank", "institution", "government", "museum", "courthouse"], body: '<path data-duo d="M3.5 8.5 12 4l8.5 4.5z"/><path d="M3.5 8.5 12 4l8.5 4.5z"/><path d="M6 11.5v5.5M10 11.5v5.5M14 11.5v5.5M18 11.5v5.5"/><path d="M3.5 20h17"/>' },
    "hand-coins": { tags: ["payment", "tip", "donate", "pay out", "salary", "pay"], body: '<circle data-duo cx="11.5" cy="7.5" r="3.2"/><circle data-duo cx="18.3" cy="9.5" r="2"/><circle cx="11.5" cy="7.5" r="3.2"/><circle cx="18.3" cy="9.5" r="2"/><path d="M2.5 13.5v8"/><path d="M5 21v-6.5h2.8c.8 0 1.5-.3 2.1-.8h3.1a1.5 1.5 0 0 1 0 3h-2.5"/><path d="M13 16.7h2.6l3.6-2.4a1.5 1.5 0 0 1 2 2.2l-4.3 3.8a2.6 2.6 0 0 1-1.7.7H5"/>' },
    "vault": { tags: ["safe", "security deposit", "strongbox", "savings", "secure"], body: '<rect data-duo x="3" y="3.5" width="18" height="15.5" rx="2.5"/><rect x="3" y="3.5" width="18" height="15.5" rx="2.5"/><path d="M6.5 19v1.5M17.5 19v1.5"/><circle cx="10.5" cy="11.25" r="3.5"/><circle data-fill cx="10.5" cy="11.25" r=".9"/><path d="M17.5 9v4.5"/>' },
    "currency-exchange": { tags: ["convert", "exchange rate", "swap currency", "fx", "transfer"], body: '<circle data-duo cx="8" cy="8" r="4.5"/><circle data-duo cx="16" cy="16" r="4.5"/><circle cx="8" cy="8" r="4.5"/><circle cx="16" cy="16" r="4.5"/><path d="M14.5 4h2a3 3 0 0 1 3 3v2.5"/><path d="m17.5 7.5 2 2 2-2"/><path d="M9.5 20h-2a3 3 0 0 1-3-3v-2.5"/><path d="m6.5 16.5-2-2-2 2"/>' },
    "money-bag": { tags: ["sack", "funds", "revenue", "budget", "wealth", "earnings"], body: '<path data-duo d="M9 7.5h6c2.8 2.3 5.5 5.6 5.5 8.8 0 2.4-1.8 3.7-4.2 3.7H7.7c-2.4 0-4.2-1.3-4.2-3.7 0-3.2 2.7-6.5 5.5-8.8z"/><path d="M9 7.5h6c2.8 2.3 5.5 5.6 5.5 8.8 0 2.4-1.8 3.7-4.2 3.7H7.7c-2.4 0-4.2-1.3-4.2-3.7 0-3.2 2.7-6.5 5.5-8.8z"/><path d="M9 7.5 7.5 4.2c1.5-.6 3-.7 4.5-.2 1.5-.5 3-.4 4.5.2L15 7.5"/><path d="M14.1 12.3c-.45-.53-1.2-.83-2.1-.83-1.2 0-2.1.6-2.1 1.5 0 1.95 4.2 1.05 4.2 3 0 .9-.9 1.5-2.1 1.5-.98 0-1.73-.3-2.25-.9"/>' },
    "circle-percent": { tags: ["interest", "rate", "tax", "discount", "percentage"], body: `${RING}<path d="m9 15 6-6"/><circle data-fill cx="9.2" cy="9.2" r="1.1"/><circle data-fill cx="14.8" cy="14.8" r="1.1"/>` },
  },
} satisfies IconSet
