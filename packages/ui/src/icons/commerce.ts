// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

const BAG = "M5.5 8h13l1 10.5a2 2 0 0 1-2 2.2H6.5a2 2 0 0 1-2-2.2z"
const CART = "M2.5 4h2.2l2.1 10.6a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 1.9-1.5L20.5 8H5.5"
const CART_DUO = "M5.5 8h15l-1.7 6.7a2 2 0 0 1-1.9 1.5H8.8a2 2 0 0 1-2-1.6z"
const WHEELS = '<circle data-fill cx="9.5" cy="20" r="1.5"/><circle data-fill cx="17" cy="20" r="1.5"/>'
const TICKET = "M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a2.5 2.5 0 0 0 0-5z"
const RECEIPT = "M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-2.33-1.5L14.33 21 12 19.5 9.67 21l-2.34-1.5L5 21z"
const CUBE_CUT = '<path data-duo d="M12 3.5 19.5 7.5v9L12 20.5l-7.5-4v-9z"/><path d="M19.5 12V7.5L12 3.5 4.5 7.5v9l7.5 4 1-.53"/><path d="M4.5 7.5 12 11.5l7.5-4M12 11.5v9"/>'
const ROSETTE = "M12 4.2A3.4 3.4 0 0 1 17.52 6.48 3.4 3.4 0 0 1 19.8 12 3.4 3.4 0 0 1 17.52 17.52 3.4 3.4 0 0 1 12 19.8 3.4 3.4 0 0 1 6.48 17.52 3.4 3.4 0 0 1 4.2 12 3.4 3.4 0 0 1 6.48 6.48 3.4 3.4 0 0 1 12 4.2z"
const HAND = '<path d="M2.5 13.5v8"/><path d="M5 21v-6.5h2.8c.8 0 1.5-.3 2.1-.8h3.1a1.5 1.5 0 0 1 0 3h-2.5"/><path d="M13 16.7h2.6l3.6-2.4a1.5 1.5 0 0 1 2 2.2l-4.3 3.8a2.6 2.6 0 0 1-1.7.7H5"/>'

export default {
  category: "Commerce",
  icons: {
    "shopping-bag": { tags: ["bag", "shop", "purchase", "buy", "store", "order"], body: `<path data-duo d="${BAG}"/><path d="${BAG}"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>` },
    "shopping-bag-plus": { tags: ["add to bag", "buy", "purchase", "new order"], body: `<path data-duo d="${BAG}"/><path d="${BAG}"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/><path d="M12 12.5v5M9.5 15h5"/>` },
    "shopping-bag-check": { tags: ["order placed", "purchased", "checkout complete", "paid"], body: `<path data-duo d="${BAG}"/><path d="${BAG}"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/><path d="m9.3 14.8 2 2 3.6-3.6"/>` },
    "shopping-cart": { tags: ["cart", "trolley", "checkout", "basket", "buy"], body: `<path data-duo d="${CART_DUO}"/><path d="${CART}"/>${WHEELS}` },
    "shopping-cart-plus": { tags: ["add to cart", "buy", "purchase", "add item"], body: `<path data-duo d="${CART_DUO}"/><path d="${CART}"/>${WHEELS}<path d="M13 9.9v4.2M10.9 12h4.2"/>` },
    "shopping-cart-check": { tags: ["in cart", "added", "checkout", "order complete"], body: `<path data-duo d="${CART_DUO}"/><path d="${CART}"/>${WHEELS}<path d="m10.4 12 1.9 1.9 3.6-3.6"/>` },
    "shopping-basket": { tags: ["basket", "groceries", "cart", "market", "shop"], body: '<path data-duo d="M4.5 10h15l-1.4 8.2a2 2 0 0 1-2 1.8H7.9a2 2 0 0 1-2-1.8z"/><path d="M3 10h18"/><path d="m4.5 10 1.4 8.2a2 2 0 0 0 2 1.8h8.2a2 2 0 0 0 2-1.8L19.5 10"/><path d="M7.5 10a4.5 4.5 0 0 1 9 0"/><path d="M10 13.5v3M14 13.5v3"/>' },
    "store": { tags: ["shop", "storefront", "retail", "market", "business"], body: '<path data-duo d="M4 9l1.3-3.8a1 1 0 0 1 1-.7h11.4a1 1 0 0 1 .95.7L20 9a2.67 2.67 0 0 1-5.33 0 2.67 2.67 0 0 1-5.34 0A2.67 2.67 0 0 1 4 9z"/><path d="M4 9l1.3-3.8a1 1 0 0 1 1-.7h11.4a1 1 0 0 1 .95.7L20 9a2.67 2.67 0 0 1-5.33 0 2.67 2.67 0 0 1-5.34 0A2.67 2.67 0 0 1 4 9z"/><path d="M5.5 12.5v6A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5v-6"/><path d="M10 20v-3.5a2 2 0 0 1 4 0V20"/>' },
    "cash-register": { tags: ["point of sale", "pos", "till", "checkout", "register"], body: '<rect data-duo x="3" y="11" width="18" height="9.5" rx="2.5"/><rect x="3" y="11" width="18" height="9.5" rx="2.5"/><rect x="5" y="3.5" width="9" height="4.5" rx="1.5"/><path d="M9.5 8v3"/><path d="M3 16.5h18"/><path d="M7 13.75h.01M10.5 13.75h.01M14 13.75h.01M17 13.75h.01"/>' },
    "tag": { tags: ["price", "label", "price tag", "sale", "category"], body: '<path data-duo d="M3.5 5.5v5.2a2 2 0 0 0 .6 1.4l7.8 7.8a2 2 0 0 0 2.8 0l5.2-5.2a2 2 0 0 0 0-2.8L12.1 4.1a2 2 0 0 0-1.4-.6H5.5a2 2 0 0 0-2 2z"/><path d="M3.5 5.5v5.2a2 2 0 0 0 .6 1.4l7.8 7.8a2 2 0 0 0 2.8 0l5.2-5.2a2 2 0 0 0 0-2.8L12.1 4.1a2 2 0 0 0-1.4-.6H5.5a2 2 0 0 0-2 2z"/><circle cx="8" cy="8" r="1.5"/>' },
    "tags": { tags: ["labels", "prices", "categories", "price tags"], body: '<path data-duo d="M2.5 7.5v4.2a2 2 0 0 0 .6 1.4l6.3 6.3a2 2 0 0 0 2.8 0l4.2-4.2a2 2 0 0 0 0-2.8L10.1 6.1a2 2 0 0 0-1.4-.6H4.5a2 2 0 0 0-2 2z"/><path d="M2.5 7.5v4.2a2 2 0 0 0 .6 1.4l6.3 6.3a2 2 0 0 0 2.8 0l4.2-4.2a2 2 0 0 0 0-2.8L10.1 6.1a2 2 0 0 0-1.4-.6H4.5a2 2 0 0 0-2 2z"/><path d="M12 3.5h1.2a2 2 0 0 1 1.4.6l6.3 6.3a2 2 0 0 1 0 2.8l-3 3"/><circle cx="6.5" cy="9.5" r="1.3"/>' },
    "ticket": { tags: ["admission", "pass", "event", "voucher", "booking"], body: `<path data-duo d="${TICKET}"/><path d="${TICKET}"/><path d="M15.5 8.5v1M15.5 11.5v1M15.5 14.5v1"/>` },
    "ticket-percent": { tags: ["coupon", "voucher", "discount", "promo code", "deal"], body: `<path data-duo d="${TICKET}"/><path d="${TICKET}"/><path d="M16 8.5v1M16 11.5v1M16 14.5v1"/><path d="m8.5 14.5 4-5"/><circle data-fill cx="8.7" cy="9.8" r="1"/><circle data-fill cx="12.3" cy="14.2" r="1"/>` },
    "ticket-check": { tags: ["validated", "checked in", "admitted", "confirmed booking"], body: `<path data-duo d="${TICKET}"/><path d="${TICKET}"/><path d="M16 8.5v1M16 11.5v1M16 14.5v1"/><path d="m8 12 2 2 3.5-3.5"/>` },
    "receipt": { tags: ["bill", "invoice", "payment", "purchase", "total"], body: `<path data-duo d="${RECEIPT}"/><path d="${RECEIPT}"/><path d="M14 7.4c-.45-.53-1.2-.83-2.1-.83-1.2 0-2.1.6-2.1 1.5 0 1.95 4.2 1.05 4.2 3 0 .9-.9 1.5-2.1 1.5-.98 0-1.73-.3-2.25-.9"/><path d="M12 5.2v1.2M12 12.7v1.2"/><path d="M9 16.5h6"/>` },
    "receipt-text": { tags: ["invoice", "bill", "statement", "order details", "itemised"], body: `<path data-duo d="${RECEIPT}"/><path d="${RECEIPT}"/><path d="M8.5 7.5h7M8.5 11h7M8.5 14.5h4"/>` },
    "receipt-refund": { tags: ["refund", "return", "money back", "reverse charge", "credit note"], body: `<path data-duo d="${RECEIPT}"/><path d="${RECEIPT}"/><path d="M9 10.5h4.5a2.5 2.5 0 0 1 0 5H11"/><path d="M11 8 8.5 10.5 11 13"/>` },
    "gift": { tags: ["present", "reward", "bonus", "surprise", "gift box"], body: '<rect data-duo x="3.5" y="8" width="17" height="4" rx="1.5"/><path data-duo d="M5 12h14v6.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5z"/><rect x="3.5" y="8" width="17" height="4" rx="1.5"/><path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/><path d="M12 8v12"/><path d="M12 8c-1.5-3-4.5-4-4.5-1.8C7.5 7.5 9 8 12 8c3 0 4.5-.5 4.5-1.8C16.5 4 13.5 5 12 8z"/>' },
    "gift-card": { tags: ["voucher", "gift voucher", "store credit", "card"], body: '<rect data-duo x="2.5" y="5.5" width="19" height="13" rx="2.5"/><rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M8.5 12v6.5M2.5 12h19"/><path d="M8.5 12C6 11 4.3 9.6 5 8.3c.8-1.4 2.7-.6 3.5 3.7.8-4.3 2.7-5.1 3.5-3.7.7 1.3-1 2.7-3.5 3.7"/>' },
    "package-check": { tags: ["delivered", "shipped", "parcel received", "order complete"], body: `${CUBE_CUT}<path d="m15 17.5 2 2 4.5-4.5"/>` },
    "package-plus": { tags: ["add parcel", "new shipment", "add product", "new order"], body: `${CUBE_CUT}<path d="M18 13.5v7M14.5 17h7"/>` },
    "package-x": { tags: ["failed delivery", "lost parcel", "cancel shipment", "returned"], body: `${CUBE_CUT}<path d="m15.5 14.5 5 5M20.5 14.5l-5 5"/>` },
    "package-search": { tags: ["track parcel", "find order", "shipment tracking", "where is my order"], body: `${CUBE_CUT}<circle cx="17" cy="16.5" r="2.8"/><path d="m19 18.5 2.3 2.3"/>` },
    "hand-package": { tags: ["delivery", "handover", "receive parcel", "courier", "fulfilment"], body: `<rect data-duo x="9" y="3.5" width="8" height="7" rx="1.5"/><rect x="9" y="3.5" width="8" height="7" rx="1.5"/><path d="M13 3.5V6"/>${HAND}` },
    "boxes": { tags: ["inventory", "stock", "warehouse", "stacked boxes", "supplies"], body: '<rect data-duo x="3" y="13" width="8" height="7.5" rx="2"/><rect data-duo x="13" y="13" width="8" height="7.5" rx="2"/><rect data-duo x="8" y="4" width="8" height="7.5" rx="2"/><rect x="3" y="13" width="8" height="7.5" rx="2"/><rect x="13" y="13" width="8" height="7.5" rx="2"/><rect x="8" y="4" width="8" height="7.5" rx="2"/><path d="M7 13v2.5M17 13v2.5M12 4v2.5"/>' },
    "badge-percent": { tags: ["discount", "sale", "offer", "deal", "promotion"], body: `<path data-duo d="${ROSETTE}"/><path d="${ROSETTE}"/><path d="m9.5 14.5 5-5"/><circle data-fill cx="9.6" cy="9.6" r="1.1"/><circle data-fill cx="14.4" cy="14.4" r="1.1"/>` },
  },
} satisfies IconSet
