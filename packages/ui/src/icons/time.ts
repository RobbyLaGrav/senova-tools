// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

const CAL = '<rect data-duo x="3.5" y="5" width="17" height="15.5" rx="2.5"/><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4"/><path d="M3.5 10h17"/>'
// Calendar with the bottom-right corner left open for a badge centred on (17, 17).
const CAL_CUT = '<path data-duo d="M20.5 11V7.5A2.5 2.5 0 0 0 18 5H6a2.5 2.5 0 0 0-2.5 2.5V18A2.5 2.5 0 0 0 6 20.5h5z"/><path d="M20.5 11V7.5A2.5 2.5 0 0 0 18 5H6a2.5 2.5 0 0 0-2.5 2.5V18A2.5 2.5 0 0 0 6 20.5h5"/><path d="M8 3v4M16 3v4"/><path d="M3.5 10h17"/>'
const CLOCK = '<circle data-duo cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/>'
// Clock face with the lower-right arc left open for a badge.
const CLOCK_CUT = '<circle data-duo cx="11.5" cy="11.5" r="8.5"/><path d="M19.87 12.98A8.5 8.5 0 1 0 12.98 19.87"/><path d="M11.5 7v4.5l2.8 1.7"/>'
const WATCH = '<circle data-duo cx="12" cy="13.5" r="7.5"/><circle cx="12" cy="13.5" r="7.5"/><path d="M10 3h4M12 3v3"/><path d="m18 6.5 1.5-1.5"/>'

export default {
  category: "Time",
  icons: {
    "calendar": { tags: ["date", "schedule", "month", "event", "day"], body: CAL },
    "calendar-days": { tags: ["month view", "schedule", "dates", "planner", "agenda"], body: `${CAL}<path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01M16 17h.01"/>` },
    "calendar-check": { tags: ["booked", "confirmed", "appointment", "scheduled", "done"], body: `${CAL}<path d="m9.2 15.3 2 2 3.8-3.8"/>` },
    "calendar-plus": { tags: ["add event", "new booking", "schedule", "create appointment"], body: `${CAL}<path d="M12 12.75v5M9.5 15.25h5"/>` },
    "calendar-minus": { tags: ["remove event", "cancel", "unschedule"], body: `${CAL}<path d="M9.5 15.25h5"/>` },
    "calendar-x": { tags: ["cancelled", "unavailable", "remove booking", "day off"], body: `${CAL}<path d="m10 13.25 4 4M14 13.25l-4 4"/>` },
    "calendar-range": { tags: ["date range", "period", "duration", "multi-day", "span"], body: `${CAL}<path d="M9.5 15.25h5"/><circle data-fill cx="7.75" cy="15.25" r="1.5"/><circle data-fill cx="16.25" cy="15.25" r="1.5"/>` },
    "calendar-repeat": { tags: ["recurring", "repeat booking", "weekly", "subscription", "regular clean"], body: `${CAL}<path d="M8.9 13.62A3.3 3.3 0 1 1 9.14 16.4"/><path d="M8.59 18.43 9.14 16.4l2.03.55"/>` },
    "calendar-event": { tags: ["event", "appointment", "selected day", "booking", "date"], body: `${CAL}<rect data-fill x="13" y="13" width="4.5" height="4.5" rx="1.2"/>` },
    "calendar-clock": { tags: ["appointment time", "schedule", "deadline", "booking slot", "due"], body: `${CAL_CUT}<circle data-duo cx="17" cy="17" r="4.5"/><circle cx="17" cy="17" r="4.5"/><path d="M17 15v2l1.3 1.3"/>` },
    "calendar-search": { tags: ["find date", "availability", "look up booking", "search events"], body: `${CAL_CUT}<circle cx="16.5" cy="16.5" r="3.3"/><path d="m19 19 2.2 2.2"/>` },
    "calendar-user": { tags: ["assigned", "staff schedule", "appointment with", "roster", "shift"], body: `${CAL_CUT}<circle cx="17" cy="14.8" r="1.9"/><path d="M13.2 21a3.8 3.8 0 0 1 7.6 0"/>` },
    "calendar-pen": { tags: ["edit event", "reschedule", "change booking", "plan"], body: `${CAL_CUT}<path d="M12.5 21l.6-2.6 5.6-5.6a1.4 1.4 0 0 1 2 2l-5.6 5.6z"/>` },
    "clock": { tags: ["time", "hour", "watch", "duration", "schedule"], body: `${CLOCK}<path d="M12 7v5l3.5 2"/>` },
    "clock-alert": { tags: ["late", "overdue", "time warning", "deadline", "delay"], body: '<circle data-duo cx="10.5" cy="12" r="8"/><circle cx="10.5" cy="12" r="8"/><path d="M10.5 7.5V12l3 1.8"/><path d="M21 7.5V13M21 16.5h.01"/>' },
    "clock-check": { tags: ["on time", "clocked in", "completed", "punctual", "time logged"], body: `${CLOCK_CUT}<path d="m15.5 18 2 2 4-4.5"/>` },
    "clock-plus": { tags: ["add time", "extend", "overtime", "log hours"], body: `${CLOCK_CUT}<path d="M18.5 14.5V21M15.25 17.75h6.5"/>` },
    "clock-pause": { tags: ["paused", "on hold", "break", "time off"], body: `${CLOCK_CUT}<path d="M16.5 15v5M20 15v5"/>` },
    "clock-x": { tags: ["missed", "expired", "no show", "time out", "cancelled slot"], body: `${CLOCK_CUT}<path d="m16 15.5 4 4M20 15.5l-4 4"/>` },
    "alarm-clock": { tags: ["alarm", "wake up", "reminder", "morning", "ring"], body: '<circle data-duo cx="12" cy="13" r="7.5"/><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5"/><path d="M3 6.5 6 3.5M21 6.5l-3-3"/><path d="m6.7 18.3-1.7 1.9M17.3 18.3l1.7 1.9"/>' },
    "hourglass": { tags: ["waiting", "loading", "time left", "sand timer", "pending"], body: '<path data-duo d="M7.5 3h9v2.5c0 2.5-4.5 4-4.5 6.5 0 2.5 4.5 4 4.5 6.5V21h-9v-2.5c0-2.5 4.5-4 4.5-6.5 0-2.5-4.5-4-4.5-6.5z"/><path d="M6 3h12M6 21h12"/><path d="M7.5 3v2.5c0 2.5 4.5 4 4.5 6.5 0-2.5 4.5-4 4.5-6.5V3"/><path d="M7.5 21v-2.5c0-2.5 4.5-4 4.5-6.5 0 2.5 4.5 4 4.5 6.5V21"/><path d="M9.5 19c.8-1 1.8-1.5 2.5-1.5s1.7.5 2.5 1.5z"/>' },
    "timer": { tags: ["stopwatch", "countdown", "duration", "lap", "track time"], body: `${WATCH}<path d="M12 13.5 15 10.5"/>` },
    "timer-reset": { tags: ["restart timer", "reset stopwatch", "redo", "lap reset"], body: '<circle data-duo cx="12" cy="13.5" r="7.5"/><path d="M4.6 12.2a7.5 7.5 0 1 0 2.1-4"/><path d="M6.7 5.2v3h3"/><path d="M10 3h4M12 3v3"/><path d="M12 10.5v3l2 2"/>' },
    "watch": { tags: ["wristwatch", "time", "wearable", "smartwatch"], body: '<circle data-duo cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="5"/><path d="M9 8 9.6 3.5h4.8L15 8"/><path d="m9 16 .6 4.5h4.8L15 16"/><path d="M12 10v2l1.2 1.2"/>' },
  },
} satisfies IconSet
