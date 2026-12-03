import{Al as e,fp as t,pp as n}from"./index-MpoHmKJ-.js";import{t as r}from"./ai-message-BsHELgMH.js";var i=n(t(),1),a=e(),o={title:`AI Message`,description:`An assistant reply with a streaming markdown body and soft caret, then an action row: copy, regenerate, thumbs up/down with a reason picker, model and time.`,category:`AI`,tags:[`assistant`,`chat`,`llm`,`reply`,`feedback`,`markdown`,`streaming`],agent:"Use for each assistant turn in a chat. Pass markdown `content`; while generating set `streaming` and keep passing the text so far. `onRegenerate` adds the retry action, `feedback`/`onFeedbackChange` control the thumbs. Put ReasoningTrace or ToolCallCard in `before`, SourcesList in `after`. User turns: UserMessage from chat-thread."},s=`The **Lisbon offsite** fits the budget if you move it one week later. Here is what changes:

1. **Flights** drop from $612 to $438 per person once school holidays end.
2. The Alfama venue has the large room free on **May 21–23**.
3. Team dinners stay within the per-diem of \`€55\`.

| Item | May 12 week | May 19 week |
| --- | ---: | ---: |
| 14 flights | $8,568 | $6,132 |
| Venue, 3 days | €4,200 | €3,600 |

Want me to hold the venue and send a calendar poll to the team?`,c=`Here is a tighter version. Moving to **May 19** saves about **$3,000** overall:

- Flights: $6,132 instead of $8,568 for 14 people.
- Venue: €3,600, with the large room free all three days.

I can hold the room for 48 hours at no cost. Shall I do that and poll the team?`;function l(){let[e,t]=i.useState(0),[n,o]=i.useState(!1);return(0,a.jsxs)(`div`,{className:`flex w-full max-w-2xl flex-col gap-8 py-2`,children:[(0,a.jsx)(`div`,{className:`ml-auto max-w-md rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-[15px]`,children:`Can we afford the Lisbon offsite in May? Budget is $15k for flights and venue.`}),(0,a.jsx)(r,{name:`Senova`,model:`Atlas 2 Pro`,timestamp:new Date(2026,10,28,14,32),meta:e?`2.4s`:`3.1s`,content:e%2?c:s,streaming:n,onRegenerate:()=>{t(e=>e+1),o(!0),setTimeout(()=>o(!1),2600)},actions:`always`,defaultFeedback:e?null:`up`},e)]})}export{l as default,o as meta};