# THE RAINMAN ☔

A retro 90s-style web application that checks if it's raining in any city using **real-time weather data** from free APIs.

## Features

- 🎮 90s pixel art aesthetic with CRT screen effects
- 🌧️ Animated rain effects when rain is detected
- ☁️ Floating cloud animations
- 🌍 **Real weather data** from Open-Meteo API (completely free!)
- 📍 Automatic geocoding for any city worldwide
- ⚡ React frontend with Rails API backend

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Ruby on Rails 8 (API mode)
- **Weather API**: Open-Meteo (free, no API key required!)
- **Geocoding**: Open-Meteo Geocoding API (free)
- **Styling**: Pure CSS with retro/pixel art theme

## Getting Started

### Prerequisites

- Ruby 3.x
- Node.js 18+
- npm or yarn

### Installation

1. **Install Rails dependencies**:
```bash
bundle install
```

2. **Install React dependencies**:
```bash
cd client
npm install
cd ..
```

### Running the Application

The React frontend is built and served by Rails from a single server:

```bash
rails server
# Runs on http://localhost:3000
```

Then open http://localhost:3000 in your browser.

### Development Mode

If you want to develop the frontend with hot-reload:

**Terminal 1 - Rails Backend**:
```bash
rails server
# Runs on http://localhost:3000
```

**Terminal 2 - React Frontend (Dev Mode)**:
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

Then open http://localhost:5173 for development with hot-reload.

### Rebuilding the Frontend

After making changes to the React app, rebuild it:

```bash
./bin/build-frontend
# Or manually:
cd client && npm run build
```

Then restart the Rails server to serve the updated build.

## How It Works

1. User enters a city name (e.g., "New York", "London", "Tokyo")
2. **Geocoding Service** converts city name to coordinates using Open-Meteo's free API
3. **Weather API Service** fetches real-time weather data:
   - Primary: **Open-Meteo** (completely free, no API key!)
   - Fallback: **WeatherAPI.com** (optional, 1M free calls/month)
4. Backend analyzes WMO weather codes to determine if it's raining
5. Animated rain effects appear on screen when rain is detected
6. Real weather data and "mentions" are displayed to the user

## Weather Detection

The app uses **WMO Weather Interpretation Codes** to detect rain:

| Code | Condition |
|------|-----------|
| 51, 53, 55 | Drizzle |
| 61, 63, 65 | Rain |
| 66, 67 | Freezing Rain |
| 80, 81, 82 | Rain Showers |
| 95, 96, 99 | Thunderstorms |

## APIs Used (All Free!)

### Open-Meteo (Primary - No API Key Required!)
- **Geocoding**: `https://geocoding-api.open-meteo.com/v1/search`
- **Weather**: `https://api.open-meteo.com/v1/forecast`
- Completely free, no registration needed
- Updates in real-time

### WeatherAPI.com (Optional Fallback)
- Sign up at https://www.weatherapi.com/ for 1 million free calls/month
- Set `WEATHERAPI_KEY` environment variable to enable
- Not required - Open-Meteo works great on its own!

## Project Structure

```
the_rainman/
├── app/
│   ├── controllers/
│   │   └── weather_controller.rb         # API endpoint
│   └── services/
│       ├── geocoding_service.rb          # City → Coordinates
│       ├── weather_api_service.rb        # Weather data fetching
│       └── social_media_scraper.rb       # Orchestrates weather check
├── client/                                # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── RainEffect.jsx            # Rain animation
│   │   │   └── CloudAnimation.jsx        # Cloud animation
│   │   ├── App.jsx                       # Main component
│   │   └── App.css                       # Retro styling
│   └── package.json
├── config/
│   └── initializers/
│       └── cors.rb                        # CORS configuration
└── Gemfile
```

## Example Cities to Try

- New York
- London
- Tokyo
- Seattle (often rainy!)
- Mumbai
- Singapore
- Sydney
- Paris
- São Paulo
- Moscow

## Why Not Social Media Scraping?

Social media APIs are now:
- ❌ Expensive (Twitter/X: $100-$5000/month)
- ❌ Restricted (Facebook/Instagram: very limited free access)
- ❌ Legally questionable to scrape without API
- ❌ Rate-limited and unreliable

Weather APIs are:
- ✅ **Free** (Open-Meteo requires no API key!)
- ✅ **Legal** (designed for public use)
- ✅ **Accurate** (real meteorological data)
- ✅ **Reliable** (professional infrastructure)

## License

© 1995 RAINMAN SYSTEMS - ALL RIGHTS RESERVED