// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

const BELL = "M6 10a6 6 0 0 1 12 0c0 4.5 1.8 6 2 6.5H4c.2-.5 2-2 2-6.5z"
const MAIL_RECT = '<rect data-duo x="3" y="5" width="18" height="14" rx="2.5"/>'
const MAIL_FLAP = '<path d="m3.5 7.5 7.3 5.4a2 2 0 0 0 2.4 0l7.3-5.4"/>'
const MAIL_CUT = '<path d="M21 12.5v-5A2.5 2.5 0 0 0 18.5 5h-13A2.5 2.5 0 0 0 3 7.5v9A2.5 2.5 0 0 0 5.5 19H13"/>'
const BUBBLE = "M12 3.5a8.5 8.5 0 0 1 0 17 8.5 8.5 0 0 1-4.25-1.14L3.5 20.5l1.14-4.25A8.5 8.5 0 0 1 12 3.5z"
const SQUARE = "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-5 3.5z"
const PHONE = "M5.5 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 3.5 5.5a2 2 0 0 1 2-2z"
const SPEAKER = "M4 9.5A1.5 1.5 0 0 1 5.5 8H8l4.2-3.6a.8.8 0 0 1 1.3.6v14a.8.8 0 0 1-1.3.6L8 16H5.5A1.5 1.5 0 0 1 4 14.5z"
const MIC = '<rect data-duo x="9" y="3" width="6" height="11" rx="3"/>'
const CUPS = '<rect data-duo x="4" y="12.5" width="4" height="7" rx="2"/><rect data-duo x="16" y="12.5" width="4" height="7" rx="2"/><path d="M4 14.5V13a8 8 0 0 1 16 0v1.5"/><rect x="4" y="12.5" width="4" height="7" rx="2"/><rect x="16" y="12.5" width="4" height="7" rx="2"/>'

const duo = (d: string) => `<path data-duo d="${d}"/><path d="${d}"/>`

export default {
  category: "Communication",
  icons: {
    // Notifications
    "bell-off": { tags: ["mute", "notifications off", "silence", "do not disturb"], body: `<path data-duo d="${BELL}"/><path d="M20 16.5c-.2-.5-2-2-2-6.5a6 6 0 0 0-9.12-5.12"/><path d="M6 10c0 4.5-1.8 6-2 6.5h8.5"/><path d="M10 19.5a2.2 2.2 0 0 0 4 0"/><path d="m3.5 3.5 17 17"/>` },
    "bell-ring": { tags: ["notification", "alarm", "ringing", "alert"], body: `${duo(BELL)}<path d="M10 19.5a2.2 2.2 0 0 0 4 0"/><path d="M2.8 8.5a8.5 8.5 0 0 1 2.4-4.6"/><path d="M21.2 8.5a8.5 8.5 0 0 0-2.4-4.6"/>` },
    "bell-plus": { tags: ["add notification", "subscribe", "new alert", "reminder"], body: `${duo(BELL)}<path d="M10 19.5a2.2 2.2 0 0 0 4 0"/><path d="M12 8v5"/><path d="M9.5 10.5h5"/>` },

    // Mail
    "mail": { tags: ["email", "envelope", "message", "letter"], body: `${MAIL_RECT}<rect x="3" y="5" width="18" height="14" rx="2.5"/>${MAIL_FLAP}` },
    "mail-open": { tags: ["email read", "envelope open", "opened", "letter"], body: duo("M3 10.2a2 2 0 0 1 .9-1.7l7-4.6a2 2 0 0 1 2.2 0l7 4.6a2 2 0 0 1 .9 1.7V18a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18z") + '<path d="m3.5 10.5 7.3 5.2a2 2 0 0 0 2.4 0l7.3-5.2"/>' },
    "mails": { tags: ["emails", "envelopes", "messages", "bulk mail", "thread"], body: '<rect data-duo x="2.5" y="8" width="16" height="12" rx="2.5"/><rect x="2.5" y="8" width="16" height="12" rx="2.5"/><path d="m3 10.5 6.3 4.6a2 2 0 0 0 2.4 0l6.3-4.6"/><path d="M6 5h13a2.5 2.5 0 0 1 2.5 2.5V15"/>' },
    "mail-plus": { tags: ["new email", "compose", "add email", "invite"], body: `${MAIL_RECT}${MAIL_CUT}${MAIL_FLAP}<path d="M18.5 15v6"/><path d="M15.5 18h6"/>` },
    "mail-check": { tags: ["email sent", "verified email", "delivered", "confirmed"], body: `${MAIL_RECT}${MAIL_CUT}${MAIL_FLAP}<path d="m15.5 18.3 2 2 3.8-3.8"/>` },
    "mail-x": { tags: ["email failed", "bounce", "unsubscribe", "delete email"], body: `${MAIL_RECT}${MAIL_CUT}${MAIL_FLAP}<path d="m16 15.5 4.5 4.5"/><path d="m20.5 15.5-4.5 4.5"/>` },
    "mailbox": { tags: ["post", "letterbox", "mail delivery", "postbox"], body: duo("M7 5.5h10a3.5 3.5 0 0 1 3.5 3.5v7.5h-17V9A3.5 3.5 0 0 1 7 5.5z") + '<path d="M7 5.5A3.5 3.5 0 0 1 10.5 9v7.5"/><path d="M14.5 12V8.5H17"/><path d="M14 16.5v4.5"/>' },
    "inbox": { tags: ["tray", "received", "messages", "incoming"], body: duo("M3 13.5V17a2.5 2.5 0 0 0 2.5 2.5h13A2.5 2.5 0 0 0 21 17v-3.5l-2.6-6.9A2.5 2.5 0 0 0 16 5H8a2.5 2.5 0 0 0-2.4 1.6z") + '<path d="M3 13.5h4.2a1 1 0 0 1 .9.6l.6 1.3a1 1 0 0 0 .9.6h4.8a1 1 0 0 0 .9-.6l.6-1.3a1 1 0 0 1 .9-.6H21"/>' },
    "inbox-in": { tags: ["receive", "download", "incoming", "tray", "archive"], body: '<path data-duo d="M3 13v4a2.5 2.5 0 0 0 2.5 2.5h13A2.5 2.5 0 0 0 21 17v-4z"/><path d="M3 13v4a2.5 2.5 0 0 0 2.5 2.5h13A2.5 2.5 0 0 0 21 17v-4"/><path d="M3 13h4.2a1 1 0 0 1 .9.6l.6 1.3a1 1 0 0 0 .9.6h4.8a1 1 0 0 0 .9-.6l.6-1.3a1 1 0 0 1 .9-.6H21"/><path d="M12 3.5V11"/><path d="m8.8 7.8 3.2 3.2 3.2-3.2"/>' },

    // Chat
    "message-circle": { tags: ["chat", "comment", "bubble", "conversation"], body: duo(BUBBLE) },
    "message-circle-more": { tags: ["chat", "typing", "comment", "conversation"], body: `${duo(BUBBLE)}<circle data-fill cx="8" cy="12" r="1.1"/><circle data-fill cx="12" cy="12" r="1.1"/><circle data-fill cx="16" cy="12" r="1.1"/>` },
    "message-circle-plus": { tags: ["new chat", "add comment", "start conversation"], body: `${duo(BUBBLE)}<path d="M12 8.5v7"/><path d="M8.5 12h7"/>` },
    "message-circle-question": { tags: ["help", "support", "faq", "ask"], body: `${duo(BUBBLE)}<path d="M9.6 9.9a2.5 2.5 0 0 1 4.9.6c0 1.6-2.5 2-2.5 3.4"/><circle data-fill cx="12" cy="16.4" r="1.1"/>` },
    "message-square": { tags: ["chat", "comment", "bubble", "feedback"], body: duo(SQUARE) },
    "message-square-plus": { tags: ["new message", "add comment", "compose", "start chat"], body: `${duo(SQUARE)}<path d="M12 7.5v6"/><path d="M9 10.5h6"/>` },
    "message-square-text": { tags: ["comment", "note", "chat", "transcript"], body: `${duo(SQUARE)}<path d="M8 9h8"/><path d="M8 12.5h5"/>` },
    "message-square-more": { tags: ["chat", "typing", "reply", "comment"], body: `${duo(SQUARE)}<circle data-fill cx="8" cy="10.5" r="1.1"/><circle data-fill cx="12" cy="10.5" r="1.1"/><circle data-fill cx="16" cy="10.5" r="1.1"/>` },
    "messages-square": { tags: ["chat", "conversation", "discussion", "thread", "forum"], body: duo("M11.5 9h7A2.5 2.5 0 0 1 21 11.5v9L18 18h-6.5A2.5 2.5 0 0 1 9 15.5v-4A2.5 2.5 0 0 1 11.5 9z") + '<path d="M15 6v-.5A2 2 0 0 0 13 3.5H5a2 2 0 0 0-2 2V15l3-2.5"/>' },
    "send": { tags: ["paper plane", "submit", "deliver", "share"], body: duo("M20.5 3.5 3.5 10.5l7 3 3 7z") + '<path d="m10.5 13.5 4-4"/>' },
    "send-horizontal": { tags: ["paper plane", "submit", "send message", "post"], body: duo("M4 4.5 20.5 12 4 19.5l2.5-7.5z") + '<path d="M6.5 12h6"/>' },
    "reply": { tags: ["respond", "answer", "back", "return"], body: '<path d="M9.5 5.5 4 11l5.5 5.5"/><path d="M4.5 11H14a6 6 0 0 1 6 6v1.5"/>' },
    "reply-all": { tags: ["respond all", "answer all", "group reply"], body: '<path d="M8 6 3 11l5 5"/><path d="M13 6l-5 5 5 5"/><path d="M8.5 11h6.5a5.5 5.5 0 0 1 5.5 5.5V18"/>' },
    "forward": { tags: ["share", "pass on", "send on", "redirect"], body: '<path d="M14.5 5.5 20 11l-5.5 5.5"/><path d="M19.5 11H10a6 6 0 0 0-6 6v1.5"/>' },
    "at-sign": { tags: ["mention", "email", "address", "handle"], body: '<circle cx="12" cy="12" r="3.5"/><path d="M15.5 8.5v4.75a2.25 2.25 0 0 0 4.5 0V12a8 8 0 1 0-3.2 6.4"/>' },
    "hash": { tags: ["channel", "hashtag", "number", "tag", "topic"], body: '<path d="M10 4 8.5 20"/><path d="M15.5 4 14 20"/><path d="M4.5 9h15.5"/><path d="M4 15h15.5"/>' },

    // Calls
    "phone": { tags: ["call", "telephone", "contact", "dial"], body: duo(PHONE) },
    "phone-call": { tags: ["calling", "ringing", "telephone", "active call"], body: `${duo(PHONE)}<path d="M14.5 3.5a6 6 0 0 1 6 6"/><path d="M14.5 7a2.5 2.5 0 0 1 2.5 2.5"/>` },
    "phone-incoming": { tags: ["inbound call", "receive call", "telephone"], body: `${duo(PHONE)}<path d="M20.5 3.5 15 9"/><path d="M15 4.5V9h4.5"/>` },
    "phone-outgoing": { tags: ["outbound call", "dial", "telephone"], body: `${duo(PHONE)}<path d="M15 9l5.5-5.5"/><path d="M16 3.5h4.5V8"/>` },
    "phone-missed": { tags: ["missed call", "declined", "telephone"], body: `${duo(PHONE)}<path d="m15.5 3.5 5 5"/><path d="m20.5 3.5-5 5"/>` },
    "voicemail": { tags: ["voice message", "recording", "tape", "answering machine"], body: '<circle data-duo cx="6.5" cy="12" r="3.5"/><circle data-duo cx="17.5" cy="12" r="3.5"/><circle cx="6.5" cy="12" r="3.5"/><circle cx="17.5" cy="12" r="3.5"/><path d="M6.5 15.5h11"/>' },

    // Audio and video
    "mic": { tags: ["microphone", "record", "voice", "audio"], body: `${MIC}<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5v3"/>` },
    "mic-off": { tags: ["mute", "microphone off", "silence", "muted"], body: `${MIC}<path d="M9.04 5.5A3 3 0 0 1 15 6v5"/><path d="M18.5 11a6.5 6.5 0 0 1-.8 3.13"/><path d="M13.71 17.27A6.5 6.5 0 0 1 5.5 11"/><path d="M12 17.5v3"/><path d="m3.5 3.5 17 17"/>` },
    "video": { tags: ["camera", "video call", "record", "meeting"], body: '<rect data-duo x="3" y="6" width="12.5" height="12" rx="2.5"/><rect x="3" y="6" width="12.5" height="12" rx="2.5"/><path d="M15.5 10.5l4.2-2.6a.8.8 0 0 1 1.3.7v6.8a.8.8 0 0 1-1.3.7l-4.2-2.6"/>' },
    "video-off": { tags: ["camera off", "stop video", "no video"], body: '<rect data-duo x="3" y="6" width="12.5" height="12" rx="2.5"/><path d="M9.5 6H13a2.5 2.5 0 0 1 2.5 2.5V12"/><path d="M3 8.5v7A2.5 2.5 0 0 0 5.5 18h7"/><path d="M16 10.2l3.7-2.3a.8.8 0 0 1 1.3.7v6.8a.8.8 0 0 1-1.3.7"/><path d="m3.5 3.5 17 17"/>' },
    "headset": { tags: ["support", "customer service", "help desk", "call center"], body: `${CUPS}<path d="M18 19.5a2 2 0 0 1-2 2h-2.5"/>` },
    "headphones": { tags: ["audio", "music", "listen", "sound"], body: CUPS },
    "megaphone": { tags: ["announcement", "broadcast", "marketing", "campaign"], body: duo("M4 10a2 2 0 0 1 2-2h3l7.2-3.9A1.2 1.2 0 0 1 18 5.2v13.6a1.2 1.2 0 0 1-1.8 1.1L9 16H6a2 2 0 0 1-2-2z") + '<path d="M7.5 16.2l1 3.6a1 1 0 0 0 1 .7h.8a.9.9 0 0 0 .9-1.1l-.7-3"/><path d="M20.5 10v4"/>' },
    "radio": { tags: ["broadcast", "live", "signal", "podcast", "stream"], body: '<circle data-fill cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4"/><path d="M5 5a10 10 0 0 0 0 14"/><path d="M19 5a10 10 0 0 1 0 14"/>' },
    "rss": { tags: ["feed", "subscribe", "blog", "news"], body: '<path d="M4.5 11.5a8 8 0 0 1 8 8"/><path d="M4.5 5a14.5 14.5 0 0 1 14.5 14.5"/><circle data-fill cx="5.5" cy="18.5" r="1.5"/>' },
    "cast": { tags: ["chromecast", "stream", "screen", "mirror"], body: '<path data-duo d="M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5z"/><path d="M3.5 8.5V7A2.5 2.5 0 0 1 6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5h-4.5"/><path d="M3.5 12.5a7 7 0 0 1 7 7"/><path d="M3.5 16a3.5 3.5 0 0 1 3.5 3.5"/>' },
    "screen-share": { tags: ["share screen", "present", "presentation", "stream"], body: '<rect data-duo x="2.5" y="4" width="19" height="13" rx="2.5"/><rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M12 17v3.5"/><path d="M8 20.5h8"/><path d="M12 13.5V8"/><path d="m9.5 10.5 2.5-2.5 2.5 2.5"/>' },
    "subtitles": { tags: ["captions", "cc", "transcript", "accessibility"], body: '<rect data-duo x="3" y="5" width="18" height="14" rx="2.5"/><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 12.5h3"/><path d="M13 12.5h4"/><path d="M7 15.5h6"/><path d="M16 15.5h1"/>' },
    "volume": { tags: ["speaker", "sound", "audio", "mute"], body: duo(SPEAKER) },
    "volume-1": { tags: ["speaker", "sound low", "quiet", "audio"], body: `${duo(SPEAKER)}<path d="M16.5 9a4.5 4.5 0 0 1 0 6"/>` },
    "volume-2": { tags: ["speaker", "sound", "loud", "audio"], body: `${duo(SPEAKER)}<path d="M16 9a4.5 4.5 0 0 1 0 6"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>` },
    "volume-x": { tags: ["mute", "muted", "sound off", "silent"], body: `${duo(SPEAKER)}<path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/>` },
    "languages": { tags: ["translate", "language", "locale", "i18n", "multilingual"], body: '<path d="M3.5 5.5h9"/><path d="M8 3.5v2"/><path d="M10.5 5.5c-.8 3.8-3.2 6.7-6.5 8.5"/><path d="M6.2 8.5c1.2 2.2 3 3.8 5 4.8"/><path d="m12.5 20.5 4-9.5 4 9.5"/><path d="M14 17h5"/>' },
  },
} satisfies IconSet
