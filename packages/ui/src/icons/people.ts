// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

// Person shifted left, badge on the right (plus, minus, x, check).
const SIDE = '<circle data-duo cx="9.5" cy="8" r="3.5"/><path data-duo d="M3 20.5V20a5.5 5.5 0 0 1 5.5-5.5h2A5.5 5.5 0 0 1 16 20v.5z"/><circle cx="9.5" cy="8" r="3.5"/><path d="M3 20.5V20a5.5 5.5 0 0 1 5.5-5.5h2A5.5 5.5 0 0 1 16 20v.5"/>'
// Person with the lower-right corner left open for a small badge.
const CORNER = '<circle data-duo cx="10" cy="7.5" r="3.5"/><path data-duo d="M3.5 20.5V20A5.5 5.5 0 0 1 9 14.5h2.5a5 5 0 0 1 2.5.7V20.5z"/><circle cx="10" cy="7.5" r="3.5"/><path d="M3.5 20.5V20A5.5 5.5 0 0 1 9 14.5h2.5a5 5 0 0 1 2.5.7"/>'
const GEAR = "M17.75 13.68 18.59 14.31l1.01-.13.42.92.92.42-.13 1.01L21.32 17.25 20.82 18.09l.13 1.01-.92.42-.42.92-1.01-.13L17.75 20.82 16.91 20.32l-1.01.13-.42-.92-.92-.42.13-1.01L14.18 17.25 14.68 16.41l-.13-1.01.92-.42.42-.92 1.01.13z"

export default {
  category: "People",
  icons: {
    "user": { tags: ["person", "account", "profile", "member"], body: '<circle data-duo cx="12" cy="7.5" r="3.5"/><path data-duo d="M5 20.5V20a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v.5z"/><circle cx="12" cy="7.5" r="3.5"/><path d="M5 20.5V20a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v.5"/>' },
    "user-round": { tags: ["person", "account", "profile", "avatar"], body: '<circle data-duo cx="12" cy="7.25" r="3.75"/><path data-duo d="M5 21a7 7 0 0 1 14 0z"/><circle cx="12" cy="7.25" r="3.75"/><path d="M5 21a7 7 0 0 1 14 0"/>' },
    "user-circle": { tags: ["avatar", "account", "profile", "person"], body: '<circle data-duo cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.5" r="3"/><path d="M6.5 19.1c1.3-2.2 3.3-3.4 5.5-3.4s4.2 1.2 5.5 3.4"/>' },
    "user-square": { tags: ["avatar", "profile picture", "account", "person"], body: '<rect data-duo x="3" y="3" width="18" height="18" rx="3"/><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="9.5" r="3"/><path d="M7 21c.5-2.8 2.5-4.8 5-4.8s4.5 2 5 4.8"/>' },
    "user-plus": { tags: ["add user", "invite", "new member", "sign up"], body: `${SIDE}<path d="M18.75 8v6"/><path d="M15.75 11h6"/>` },
    "user-minus": { tags: ["remove user", "unfollow", "delete member"], body: `${SIDE}<path d="M15.75 11h6"/>` },
    "user-x": { tags: ["remove user", "block", "ban", "deactivate"], body: `${SIDE}<path d="m16.5 8.75 4.5 4.5"/><path d="m21 8.75-4.5 4.5"/>` },
    "user-check": { tags: ["verified user", "approved", "member", "confirmed"], body: `${SIDE}<path d="m15.75 11.25 2 2 4-4"/>` },
    "user-cog": { tags: ["account settings", "user preferences", "admin", "manage user"], body: `${CORNER}<path d="${GEAR}"/><circle cx="17.75" cy="17.25" r="1.2"/>` },
    "user-pen": { tags: ["edit user", "edit profile", "rename", "update account"], body: `${CORNER}<path d="m14.5 21.25.6-2.6 4.3-4.3a1.45 1.45 0 0 1 2.05 2.05l-4.3 4.3z"/>` },
    "user-search": { tags: ["find user", "lookup", "people search", "directory"], body: `${CORNER}<circle cx="17.25" cy="16.75" r="2.75"/><path d="m19.3 18.8 2.2 2.2"/>` },
    "user-clock": { tags: ["pending user", "waiting", "shift", "availability", "last seen"], body: `${CORNER}<circle cx="17.75" cy="17.25" r="3.75"/><path d="M17.75 15.5v1.75l1.2 1.1"/>` },
    "user-star": { tags: ["vip", "favorite contact", "premium", "starred user"], body: `${CORNER}<path d="M18 14l.94 2.31 2.48.18-1.9 1.6.6 2.42L18 19.2l-2.12 1.31.6-2.42-1.9-1.6 2.48-.18z"/>` },
    "users": { tags: ["team", "group", "people", "members"], body: '<circle data-duo cx="9" cy="8" r="3.5"/><path data-duo d="M2.5 20.5V20A5.5 5.5 0 0 1 8 14.5h2a5.5 5.5 0 0 1 5.5 5.5v.5z"/><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5V20A5.5 5.5 0 0 1 8 14.5h2a5.5 5.5 0 0 1 5.5 5.5v.5"/><path d="M15.5 4.5a3.5 3.5 0 0 1 0 7"/><path d="M17.8 14.8a5.5 5.5 0 0 1 3.7 5.2v.5"/>' },
    "users-round": { tags: ["team", "group", "people", "community"], body: '<circle data-duo cx="9" cy="7.5" r="3.5"/><path data-duo d="M2.5 20.5a6.5 6.5 0 0 1 13 0z"/><circle cx="9" cy="7.5" r="3.5"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0"/><path d="M15.5 4a3.5 3.5 0 0 1 0 7"/><path d="M17.8 14.6a6.5 6.5 0 0 1 3.7 5.9"/>' },
    "contact": { tags: ["address book", "contacts", "directory", "phonebook", "crm"], body: '<rect data-duo x="4.5" y="3" width="15" height="18" rx="2.5"/><rect x="4.5" y="3" width="15" height="18" rx="2.5"/><circle cx="12" cy="9.5" r="2.5"/><path d="M8 16.5a4 4 0 0 1 8 0"/><path d="M3 8h3"/><path d="M3 16h3"/>' },
    "id-card": { tags: ["identity", "badge", "license", "membership", "profile card"], body: '<rect data-duo x="2.5" y="5" width="19" height="14" rx="2.5"/><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><circle cx="8.5" cy="10" r="2.2"/><path d="M5 19c0-2.4 1.6-4.2 3.5-4.2S12 16.6 12 19"/><path d="M14.5 10h4"/><path d="M14.5 13.5h3"/>' },
    "id-badge": { tags: ["lanyard", "employee", "staff", "name tag", "pass"], body: '<rect data-duo x="5" y="4.5" width="14" height="17" rx="2.5"/><path d="M9.5 4.5H7.5A2.5 2.5 0 0 0 5 7v12a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 19V7a2.5 2.5 0 0 0-2.5-2.5h-2"/><rect x="9.5" y="2.5" width="5" height="4" rx="1.5"/><circle cx="12" cy="11.5" r="2.2"/><path d="M8.5 18c.4-1.8 1.8-3 3.5-3s3.1 1.2 3.5 3"/>' },
    "crown": { tags: ["owner", "vip", "premium", "admin", "leader"], body: '<path data-duo d="M4 7.5l3.8 4L12 5l4.2 6.5 3.8-4-1.6 9.5H5.6z"/><path d="M4 7.5l3.8 4L12 5l4.2 6.5 3.8-4-1.6 9.5H5.6z"/><path d="M6 20.5h12"/>' },
    "smile": { tags: ["happy", "emoji", "satisfaction", "feedback", "face"], body: '<circle data-duo cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><circle data-fill cx="9" cy="9.5" r="1.1"/><circle data-fill cx="15" cy="9.5" r="1.1"/>' },
  },
} satisfies IconSet
