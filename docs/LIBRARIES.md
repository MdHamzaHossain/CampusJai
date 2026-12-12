# Libraries and Services

Everything here is free and open source. No paid service or API key is needed.

## Backend (root `package.json`)

| Package | Used for |
|---|---|
| **express** | The web server and API routes (`src/routes/`). |
| **@prisma/client** | Talking to the database from JavaScript (`prisma.event.findMany(...)`). |
| **prisma** (dev) | Creates the database from `schema.prisma`, runs migrations, Prisma Studio. |
| **bcryptjs** | Hashing passwords so the real password is never stored. |
| **jest** (dev) | Running the tests in `tests/`. |
| **supertest** (dev) | Calling the real Express app in route tests (`tests/routes/`) without opening a port. |
| **nodemon** (dev) | Restarts the API when a file changes (`npm run server`). |
| **concurrently** (dev) | Runs the API and the website with one command (`npm run dev`). |

Database: **SQLite** (built into Prisma, no install needed).

## Frontend (`client/package.json`)

| Package | Used for |
|---|---|
| **react**, **react-dom** | Building the pages out of components. |
| **react-router-dom** | Moving between pages (`/`, `/events/5`, `/my-events` ...). |
| **dayjs** | Working with dates: building the month grid, formatting "Wed 18 Nov". Much smaller than Moment.js. |
| **leaflet**, **react-leaflet** | The map on the "add university" form. |
| **react-icons** | Icons (we use the Lucide set, imported from `react-icons/lu`). |
| **vite** (dev) | Runs the website in development and builds it for production. |
| **@vitejs/plugin-react** (dev) | Lets Vite understand React (JSX). |

No CSS framework is used. The styles are plain CSS with variables in `client/src/styles/`,
so the light and dark themes are just two sets of colours (`theme.css`).
The charts on the analytics page are drawn with plain SVG (`components/Charts.jsx`), no chart library.

## Free online services

| Service | Used for | Notes |
|---|---|---|
| **OpenStreetMap tiles** | The map background | Free, needs internet. Attribution is shown on the map. |
| **Nominatim** (OpenStreetMap) | Searching an address on the map and finding the address of a clicked point | Free, rate limited to about 1 request per second, which is fine for a sign-up form. |
| **Google Fonts** | The fonts Outfit (headings) and DM Sans (text) | If offline, the browser falls back to a system font. |

## Things we decided not to use

| Idea | Why not |
|---|---|
| Google Maps | Needs a billing account and API key. |
| Email notifications (SendGrid, Gmail SMTP) | Needs accounts and secrets; the brief allowed in-app notifications only. |
| A chart library (Chart.js, Recharts) | Two simple charts were easy to draw with SVG. |
| Tailwind / UI kits | Plain CSS is easier to read for beginners and to explain in the viva. |
| JWT / OAuth login | Kept login simple so it is easy to demonstrate. |
