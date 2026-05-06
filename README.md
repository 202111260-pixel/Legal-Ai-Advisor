# Legal AI Advisor — Forensic Cybercrime Analysis Platform

A web-based AI-powered legal advisor for analyzing cybercrime cases under **Omani law (Royal Decree 12/2011)**. Built for investigators, legal professionals, and CERT Oman-aligned workflows.

---

## Overview

Legal AI Advisor is a full-stack frontend application that simulates an intelligent investigator console. It accepts Arabic or English case statements, performs automated OSINT-style entity extraction, matches relevant legal articles, and generates court-ready reports — all without sending sensitive data to external servers.

---

## Features

- **AI-Powered Case Analysis** — Submits case statements to an LLM and receives structured legal verdicts with article citations
- **OSINT Entity Extraction** — Automatically extracts URLs, IPs, phone numbers, IBANs, amounts, and timestamps from case text
- **Legal Article Matching** — Maps extracted entities and patterns to specific articles of the Omani Cybercrime Law
- **Precedent Matching** — Cosine-similarity matching against known case precedents
- **Brand Impersonation Detection** — Identifies mentions of Omani banks, telecoms, and government entities
- **Case Registry** — Tracks all submitted cases in a local session registry
- **Forecast & Risk Scoring** — Predicts likely case outcomes and risk levels
- **Court-Ready Reports** — Generates sealed, formatted PDF-style legal referral reports
- **Bilingual Support** — Arabic and English interface
- **Interactive Map** — Mapbox-powered geolocation visualization

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion 11 |
| Icons | Lucide React |
| Maps | Mapbox GL JS 3 |

---

## Project Structure

```
src/
├── App.jsx                 # Root router (landing page vs. app console)
├── components/             # Landing page sections (Hero, Evidence, Capabilities…)
└── app/
    ├── AppShell.jsx        # Investigator console chrome & routing
    ├── NewCase.jsx         # Case intake form
    ├── AnalysisResult.jsx  # AI verdict display
    ├── CasesRegistry.jsx   # Case history
    ├── ReportPage.jsx      # Court-ready report generator
    ├── Forecast.jsx        # Risk & outcome forecast
    ├── data/
    │   └── decree.js       # Omani Cybercrime Law articles & precedents
    └── lib/
        ├── recon.js        # OSINT entity extraction engine
        ├── cases.js        # Case storage & retrieval
        ├── forecast.js     # Outcome prediction logic
        ├── liveSignals.js  # Real-time signal simulation
        ├── zenmux.js       # LLM API gateway
        └── telemetry.js    # Session analytics
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- A Mapbox public token

### Installation

```bash
git clone https://github.com/202111260-pixel/Legal-Ai-Advisor.git
cd Legal-Ai-Advisor
npm install
```

### Configuration

Create a `.env` file in the project root:

```env
VITE_MAPBOX_TOKEN=your_mapbox_token_here
VITE_AI_API_KEY=your_ai_api_key_here
```

### Running Locally

```bash
npm run dev
```

### Building for Production

```bash
npm run build
npm run preview
```

---

## Legal Reference

This platform is aligned with:
- **Royal Decree No. 12/2011** — Omani Combating Cybercrime Law
- **CERT Oman** guidelines and reporting standards

---

## Developer

**Mohammed Salim Said Al Hajri**  
German University of Technology in Oman (GUtech)  
Student ID: 202111260
