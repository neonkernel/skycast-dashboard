# ☁️ SkyCast Dashboard

A production-grade weather web application built with **Next.js 14** and **TypeScript**.
Features real-time forecasts, hourly temperature charts, 7-day outlooks, and geolocation-based auto-detection.
Integrates with the OpenWeatherMap API via a lightweight caching layer backed by **Redis** to deliver sub-200ms responses.

![SkyCast Dashboard](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Redis](https://img.shields.io/badge/Redis-7-red?logo=redis)
![Docker](https://img.shields.io/badge/Docker-ready-blue?logo=docker)

---

## ✨ Features

- 🌡️ **Real-time current weather** — temperature, feels-like, high/low, UV index
- 📊 **48-hour hourly chart** — temperature trend + precipitation probability (Chart.js)
- 📅 **7-day daily forecast** — min/max temps, wind, and rain chance
- 📍 **Geolocation auto-detection** — automatically loads weather for your location
- 🔍 **City search** — debounced city search with autocomplete
- ⚡ **Redis caching** — current weather cached 5 min, forecasts 30 min
- 🎭 **Demo mode** — works without an API key using realistic mock data
- 🐳 **Docker-first** — single `docker compose up --build` to run everything

---

## 🚀 Quick Start

### Option A — Docker (recommended)

bash
git clone https://github.com/yourname/skycast-dashboard.git
cd skycast-dashboard
docker compose up --build


Open [http://localhost:3000](http://localhost:3000) — the app starts in **demo mode** automatically.

To use live weather data, create a free key at [openweathermap.org](https://openweathermap.org/api):

bash
OPENWEATHER_API_KEY=your_key_here docker compose up --build


### Option B — Local development

bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local and set OPENWEATHER_API_KEY

# 3. Start Redis (requires Docker)
docker run -d -p 6379:6379 redis:7-alpine

# 4. Start the dev server
npm run dev


Open [http://localhost:3000](http://localhost:3000).

---

## 🏗️ Architecture


┌─────────────────────────────────────────────────┐
│                  Next.js App                    │
│  ┌─────────────────┐  ┌──────────────────────┐  │
│  │   React UI      │  │   API Routes         │  │
│  │  (client-side)  │  │  /api/weather/current│  │
│  │                 │  │  /api/weather/forecast│ │
│  │  - SearchBar    │  │  /api/search         │  │
│  │  - WeatherCard  │  │  /api/health         │  │
│  │  - HourlyChart  │  └──────────┬───────────┘  │
│  │  - DailyForecast│             │               │
│  └─────────────────┘             │               │
└────────────────────────────────┬─┼───────────────┘
                                 │ │
                    ┌────────────▼─▼────────────┐
                    │    Redis Cache (5-30 min) │
                    └────────────┬──────────────┘
                                 │ (cache miss)
                    ┌────────────▼──────────────┐
                    │  OpenWeatherMap API       │
                    │  - /data/2.5/weather      │
                    │  - /data/3.0/onecall      │
                    │  - /geo/1.0/direct        │
                    └───────────────────────────┘


---

## 🔧 Environment Variables

| Variable | Default | Description |
|---|---|---|
| `OPENWEATHER_API_KEY` | `DEMO_MODE` | OpenWeatherMap API key |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection URL |
| `CACHE_TTL` | `300` | Current weather cache TTL (seconds) |
| `DEFAULT_CITY` | `New York` | Fallback city |
| `DEMO_MODE` | `true` | Force demo/mock data |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Charts | Chart.js 4 + react-chartjs-2 |
| Cache | Redis 7 (ioredis) |
| Weather API | OpenWeatherMap |
| Container | Docker + Docker Compose |

---

## 📁 Project Structure


skycast-dashboard/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health/route.ts
│   │   │   ├── search/route.ts
│   │   │   └── weather/
│   │   │       ├── current/route.ts
│   │   │       └── forecast/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── CurrentWeatherCard.tsx
│   │   ├── DailyForecast.tsx
│   │   ├── DemoModeBanner.tsx
│   │   ├── HourlyChart.tsx
│   │   ├── LoadingSkeleton.tsx
│   │   ├── SearchBar.tsx
│   │   └── WeatherStats.tsx
│   ├── lib/
│   │   ├── mockData.ts
│   │   ├── redis.ts
│   │   └── weatherClient.ts
│   └── types/
│       └── weather.ts
├── public/
│   └── favicon.svg
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── next.config.js
├── package.json
├── tailwind.config.ts
└── tsconfig.json


---

## 📜 License

MIT © 2024 SkyCast Contributors

