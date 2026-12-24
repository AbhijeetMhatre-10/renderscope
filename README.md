<div align="center">
  <h1>RenderScope</h1>
  <p>Web Performance Inspector & Waterfall Visualizer</p>
</div>

_RenderScope analyzes websites with Google PageSpeed Insights, then turns Lighthouse performance data into an interactive network waterfall, bottleneck findings, AI-assisted explanations, and local comparisons._

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Architecture](#️-architecture)
- [Screenshots](#-screenshots)
- [Live Demo](#-live-demo)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Folder Structure](#-folder-structure)
- [Security](#-security)
- [AI Insights](#-ai-insights)
- [Performance Analysis and Simulation](#-performance-analysis-and-simulation)
- [Deployment](#-deployment)

---

## 🧠 Overview

RenderScope is a browser-based web performance inspection tool. Enter a public website URL to request a Lighthouse performance audit through the Google PageSpeed Insights API, then explore the reported metrics and network resources in a set of interactive views.

The app is a single-page React application with four main routes:

- `/` — product overview and URL entry
- `/analyze` — start or inspect a website analysis
- `/history` — browse locally saved runs
- `/compare` — compare two saved analyses

Analysis history is stored in the browser; this project does not require a separate application database or user account.

---

## ✨ Features

### 🔎 Website Analysis and Waterfall

| Feature | Description |
| --- | --- |
| **PageSpeed Insights audit** | Request Lighthouse performance data for a URL using desktop or mobile strategy. |
| **Performance metrics** | Review TTFB, FCP, LCP, DOM Content Loaded, Window Load, request count, transfer size, and JavaScript weight. |
| **Resource breakdown** | Explore resources by type, including JavaScript, images, CSS, fonts, HTML, and other requests. |
| **Interactive waterfall** | Filter and search resources, adjust the timeline zoom, inspect timing bars, and open resource details. |
| **Loading replay** | Replay resource and milestone timing with playback controls and adjustable speeds. |

### 🕵️ Findings, AI, and Simulation

| Feature | Description |
| --- | --- |
| **Performance Detective** | Apply configurable heuristic thresholds to find large assets, slow requests, and high request counts. Findings are heuristics, not universal performance rules. |
| **AI explanations** | Request an overall summary, an explanation of a finding, or details about an individual resource. |
| **Structured fallback insights** | Continue to get deterministic, locally generated explanations when the Gemini endpoint is not configured or available. |
| **Performance simulation** | Model how selected network, CPU, cache, and image-loading conditions could affect metrics. Simulated values are estimates, not live browser measurements. |
| **Analysis loading experience** | Use the Packet Rush mini-game or Render Pipeline visualizer while an audit is running. |

### 🗂️ Local History and Comparison

| Feature | Description |
| --- | --- |
| **Saved runs** | Store analysis metrics and resource details in IndexedDB, with a localStorage fallback. |
| **History tools** | Search, open, re-run, compare, or remove saved analyses. Sample runs are available for previewing the interface. |
| **Before vs After comparison** | Compare two runs across performance metrics and view their waterfalls side by side. |

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| **React 19** | Component-based user interface |
| **Vite 8** | Development server and production build |
| **React Router 7** | Client-side page routing |
| **Redux Toolkit** | Shared application and UI state |
| **Tailwind CSS** | Utility-first styling |
| **Framer Motion** | Page transitions and interface animations |
| **GSAP** | Waterfall timeline and replay animations |

### Data and integrations

| Technology | Purpose |
| --- | --- |
| **Google PageSpeed Insights API v5** | Lighthouse performance audits and network request data |
| **IndexedDB / localStorage** | Browser-local analysis history |
| **Google Gemini API** | Optional AI-generated performance insights through the Vite `/api/ai` middleware |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[User] --> APP[React + Vite application]
    APP -->|Audit request| PSI[Google PageSpeed Insights API]
    PSI -->|Lighthouse metrics and resources| APP
    APP --> DET[Findings, waterfall, replay, and simulation]
    APP <--> HIST[(Browser history: IndexedDB or localStorage)]
    APP -->|Optional AI request| PROXY[Vite /api/ai middleware]
    PROXY -->|When configured| GEM[Google Gemini API]
    PROXY -. Missing key or unavailable .-> FALLBACK[Structured local insights]
    FALLBACK --> APP
    GEM --> APP
```

---

## 📸 Screenshots

Replace each `PASTE_SCREENSHOT_URL_HERE` value with the URL for the corresponding image.

| View | Preview |
| --- | --- |
| **Home** | ![RenderScope home page](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091158/Screenshot_2026-12-24_at_9.20.34_AM_qziwus.png) |
| **Analysis loading — Packet Rush** | ![Packet Rush loading screen](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091125/Screenshot_2026-12-24_at_9.20.42_AM_szz4v2.png) |
| **Analysis loading — Render Pipeline** | ![Render Pipeline loading screen](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091226/Screenshot_2026-12-24_at_9.20.46_AM_lvnszn.png) |
| **Analysis overview** | ![Analysis overview and performance metrics](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091163/Screenshot_2026-12-24_at_9.20.57_AM_hiuqkr.png) |
| **History** | ![Saved analysis history](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091164/Screenshot_2026-12-24_at_9.21.01_AM_lqdrt6.png) |
| **Compare** | ![Before and after comparison](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091164/Screenshot_2026-12-24_at_9.21.04_AM_kn7u0x.png) |
| **Waterfall** | ![Saved analysis waterfall](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091169/Screenshot_2026-12-24_at_9.24.57_AM_sw5iz7.png) |
| **Resources** | ![Analysis resource list](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091173/Screenshot_2026-12-24_at_9.25.00_AM_lqnx5e.png) |
| **AI Insights** | ![AI performance insights](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091169/Screenshot_2026-12-24_at_9.25.04_AM_ahbzpa.png) |
| **Simulation** | ![Modeled performance simulation](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798091170/Screenshot_2026-12-24_at_9.25.16_AM_c6hdgm.png) |

---

## 🚀 Live Demo

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://renderscope-snowy.vercel.app/)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** and **npm**
- A Google PageSpeed Insights API key is optional; requests can be made without one, subject to Google's quota and access limits.
- A Gemini API key is optional; the local structured insight fallback works without it.

### Installation

1. Clone the repository and open a terminal in its root directory.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a local environment file if you want to configure the optional integrations:

   ```bash
   cp .env.example .env.local
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite (by default, **http://localhost:5173**).

### Lint and production build

```bash
npm run lint
npm run build
```

To serve the production build locally:

```bash
npm run preview
```

---

## 🔑 Environment Variables

The values below are optional. Copy `.env.example` to `.env.local` and restart Vite after changing environment settings.

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_PAGESPEED_API_KEY` | No | Optional key for Google PageSpeed Insights API requests. Because it uses the `VITE_` prefix, it is included in client-side code; apply API restrictions and do not use it for secrets. |
| `VITE_PAGESPEED_TIMEOUT_MS` | No | PageSpeed request timeout in milliseconds. The example environment file sets this to `600000`; the application default when unset is `120000`. |
| `GEMINI_API_KEY` | No | Server-side key used by the `/api/ai` endpoint for Gemini requests. On Vercel, add it as a server environment variable. Keep it private and do not rename it with a `VITE_` prefix. |
| `GEMINI_MODEL` | No | Gemini model name used by the endpoint. Defaults to `gemini-3.6-flash`. |
| `VITE_AI_ENDPOINT` | No | AI endpoint used by the frontend. Defaults to `/api/ai`. |

On Vercel, `api/ai.js` provides the server-side `/api/ai` function. Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in the Vercel project's environment variables, then redeploy. `VITE_AI_ENDPOINT` is embedded at build time and defaults to `/api/ai`. Other static hosts need their own server-side endpoint compatible with this API; the Vite middleware is only for development and preview.

---

## 📁 Folder Structure

```text
.
├── api/
│   └── ai.js              # Vercel serverless endpoint for Gemini requests
├── public/                 # Static public assets
├── server/
│   ├── aiHandler.js        # Shared Gemini request handler
│   └── aiProxyPlugin.js    # Vite dev/preview middleware
└── src/
    ├── analysis/           # Performance finding engine and heuristic detectors
    ├── app/                # Router, lazy route loader, and providers
    ├── components/
    │   ├── ai/             # AI analysis and inline explanations
    │   ├── common/         # Shared states and analysis loading visuals
    │   ├── compare/        # Side-by-side waterfall comparison
    │   ├── detective/      # Performance finding views
    │   ├── layout/         # App shell and navigation
    │   ├── simulation/     # Performance simulation UI
    │   ├── ui/             # Reusable interface components
    │   └── waterfall/      # Waterfall, resource details, and replay controls
    ├── hooks/              # Analysis, history, replay, and AI hooks
    ├── pages/              # Home, Analyze, History, Compare, and Not Found pages
    ├── services/           # PageSpeed, resource, history, and AI services
    ├── simulation/         # Simulation engine
    ├── store/              # Redux store and application state
    └── utils/               # Performance metric utilities
```

---

## 🔒 Security

- Keep `.env.local` and any deployment secrets out of version control.
- `GEMINI_API_KEY` is read by the server-side AI handler. Do not expose it through a `VITE_` variable or embed it in frontend code.
- `VITE_PAGESPEED_API_KEY` is client-visible by design. Restrict its use in Google Cloud, and avoid using a credential with broader permissions.
- In production, route Gemini requests through a server-side endpoint rather than exposing the key in a static frontend.

---

## 🤖 AI Insights

RenderScope can generate three types of AI assistance: an overall website performance summary, an explanation of a specific finding, and an explanation of an individual resource. The frontend sends measured metrics and resource summaries to the configured AI endpoint.

The Vite middleware serves `/api/ai` in development and preview; on Vercel, `api/ai.js` serves that route. Both forward supported requests to Gemini when `GEMINI_API_KEY` is configured. If the key is missing or the endpoint is unavailable, the app provides structured local insights based on the analysis data and heuristic findings.

---

## 📈 Performance Analysis and Simulation

The Performance Detective evaluates metrics and resource data against configurable thresholds to highlight potential issues such as large JavaScript or image payloads, slow resources, and high request volume. These are inspection heuristics; validate findings against the needs and measurements of the site being analyzed.

The Simulation view models selected network and CPU conditions, browser caching, and image-loading behavior. Simulation results are projections based on the captured analysis, not a second live browser audit.

---

## 🚢 Deployment

1. Build the frontend:

   ```bash
   npm run build
   ```

2. Deploy the generated `dist/` directory to a static hosting provider.
3. Configure the host to serve `index.html` for application routes such as `/analyze`, `/history`, and `/compare`.
4. Set any `VITE_` variables before building. These values are public in the generated client bundle.
5. For Vercel, the `api/ai.js` function is deployed with the frontend. Add `GEMINI_API_KEY` and optionally `GEMINI_MODEL` in Vercel's server environment variables, then redeploy. For other static hosts, deploy a compatible server-side `/api/ai` endpoint and set `VITE_AI_ENDPOINT` to its URL before building. The Vite middleware is only for development and preview.

The PageSpeed Insights key is optional, and the AI insight fallback does not require a Gemini key.
