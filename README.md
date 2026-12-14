# prototype-dashboard

A one-screen studio dashboard for **byvalizada**: deals, contacts, tasks, messages, calendar and reports on tilted glass panels in front of an evening room. The interface is in Azerbaijani and the money is in manat.

Live: https://byvalizada.github.io/prototype-dashboard/

This is a prototype. Every company, person and amount in it is made up, and there is no server: changes are kept in your own browser.

## Video

A 23 second vertical film of the desktop version in use at a desk (1080x1920, with sound). Click the cover to play it.

<a href="https://byvalizada.github.io/prototype-dashboard/media/byvalizada-dashboard.mp4"><img src="public/media/byvalizada-dashboard-cover.jpg" width="240" alt="Play the byvalizada dashboard video"></a>

## Stack

React 19, TypeScript and Vite. Plain CSS, icons from lucide. The charts are drawn by hand in SVG, without a chart library.

## Run it

```bash
npm install
npm run dev
```

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run typecheck` | Type check only |
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serve the production build locally |

Every push to `main` builds the page and publishes it to GitHub Pages.

## Where things are

| Path | What it is |
|---|---|
| `src/data/crm.ts` | The sample deals, contacts, companies, tasks and messages. Start here to change the content. |
| `src/data/select.ts` | Everything counted from that data: totals, forecast, months, sources |
| `src/state/store.tsx` | The changes made on the page, and keeping them in the browser |
| `src/pages/` | One file per section |
| `src/components/` | Side menu, right-hand panels, dialogs, charts and small shared parts |
| `src/hooks/motion.ts` | Counting numbers and the reduced motion check |
| `src/styles/style.css` | All styles, including the tablet and phone layouts |
| `public/media/` | The video and its cover. The page itself does not load them. |

## Behaviour

- A click on a stage shows its deals below the chart.
- On "Sövdələşmələr" a card can be dragged to another stage, or opened and changed there.
- Deals, tasks, replies and the revenue target can be added or changed. "Ayarlar" puts the sample data back.
- The page always fits one screen; only the lists inside it scroll.
- With reduced motion switched on, nothing slides or counts up.

## Images and typeface

The room behind the panels is AI-generated, and so are the man and the desk in the video. The dashboard on the monitor is this page. Inter is under the SIL Open Font License.
