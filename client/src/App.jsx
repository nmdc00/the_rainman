import { useState, useEffect } from 'react'
import './App.css'
import RainEffect from './components/RainEffect'
import CloudAnimation from './components/CloudAnimation'
import CityAutocomplete from './components/CityAutocomplete'
import WeatherSprite from './components/WeatherSprite'
import WeatherRunner from './components/WeatherRunner'
import soundEffects from './utils/soundEffects'

function App() {
  const [city, setCity] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showGame, setShowGame] = useState(false)

  // Play power-up sound on mount
  useEffect(() => {
    soundEffects.playPowerUpSound()
  }, [])

  const checkWeather = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Play loading sound
    soundEffects.playLoadingSound()

    try {
      const response = await fetch('/weather/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ city })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('Response data:', data) // Debug log
      setResult(data)

      // Play appropriate sound based on weather
      if (data.is_raining) {
        soundEffects.playRainSound()
      } else {
        soundEffects.playSunnySound()
      }
    } catch (error) {
      console.error('Error:', error)
      setError('Failed to fetch weather data. Make sure Rails server is running!')
      soundEffects.playErrorSound()
    } finally {
      setLoading(false)
    }
  }

  const handleCitySelect = (selectedCity) => {
    setCity(selectedCity)
  }

  const handleCityChange = (newCity) => {
    setCity(newCity)
    // Clear results when user starts typing a new city
    if (result && newCity !== city) {
      setResult(null)
      setError(null)
    }
  }

  return (
    <div className="game-container">
      {result?.is_raining && <RainEffect />}
      <CloudAnimation />

      {/* Retro stars background */}
      <div className="stars-bg"></div>

      <div className="pixel-border game-screen">
        <div className="crt-effect"></div>

        <div className="game-content">
          {/* Animated title */}
          <div className="title-wrapper">
            <div className="title-glow"></div>
            <h1 className="pixel-title glitch" data-text="THE RAINMAN">
              THE RAINMAN
            </h1>
            <div className="title-underline"></div>
          </div>

          <div className="subtitle-container">
            <span className="pixel-text blink flash">▼ INSERT CITY ▼</span>
          </div>

          <form onSubmit={checkWeather} className="city-form">
            <div className="input-group">
              <CityAutocomplete
                value={city}
                onChange={handleCityChange}
                onSelect={handleCitySelect}
              />
            </div>

            <button
              type="submit"
              className="pixel-button"
              disabled={loading}
              onClick={() => soundEffects.playBeep()}
            >
              {loading ? (
                <span className="loading-text">
                  <span className="dot">.</span>
                  <span className="dot">.</span>
                  <span className="dot">.</span>
                  ◢ CHECKING ◣
                  <span className="dot">.</span>
                  <span className="dot">.</span>
                  <span className="dot">.</span>
                </span>
              ) : (
                '▶ CHECK WEATHER ◀'
              )}
            </button>
          </form>

          {error && (
            <div className="error-box fade-in">
              <p className="pixel-text small">⚠️ {error}</p>
            </div>
          )}

          {result && !error && (
            <div className={`result-box ${result.is_raining ? 'raining' : 'sunny'} fade-in`}>
              <div className="location-header">
                <div className="location-badge">
                  <span className="pixel-text">━━━ {result.city.toUpperCase()} ━━━</span>
                </div>
              </div>

              <div className="weather-status">
                <WeatherSprite
                  weatherCode={result.weather_code}
                  isRaining={result.is_raining}
                />

                <h2 className="status-text flash-text">
                  {result.is_raining ? '🌧️ IT\'S RAINING!' : '☀️ NO RAIN DETECTED'}
                </h2>

                {result.temperature && (
                  <p className="pixel-text small temperature-display">
                    🌡️ {result.temperature}°C | {result.condition}
                  </p>
                )}
              </div>

              <div className="social-analysis">
                <div className="analysis-header">
                  <span className="pixel-bracket">[</span>
                  <p className="pixel-text small">◆ REAL-TIME WEATHER ANALYSIS ◆</p>
                  <span className="pixel-bracket">]</span>
                </div>
                <div className="scan-line"></div>
                <div className="data-stream"></div>
              </div>

              {result.mentions && result.mentions.length > 0 && (
                <div className="mentions-box">
                  <div className="mentions-header">
                    <span className="pixel-text small blink">▸</span>
                    <span className="mentions-title"> WEATHER REPORTS</span>
                    <span className="pixel-text small blink">◂</span>
                  </div>
                  <ul className="mentions-list">
                    {result.mentions.map((mention, idx) => (
                      <li
                        key={idx}
                        className="mention-item slide-in"
                        style={{animationDelay: `${idx * 0.15}s`}}
                      >
                        <span className="mention-bullet flash">▸</span>
                        <span className="mention-text">{mention}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="game-launch-section">
                <button
                  className="pixel-button game-launch-btn"
                  onClick={() => {
                    setShowGame(true)
                    soundEffects.playPowerUpSound()
                  }}
                >
                  🏃 PLAY WEATHER RUNNER 🏃
                </button>
                <p className="pixel-text tiny game-hint blink">
                  ▸ Run through {result.city} in {result.is_raining ? 'the rain' : 'the sunshine'}! ◂
                </p>
              </div>

              <div className="result-footer">
                <div className="pixel-text small footer-text">
                  <span className="blink cursor">█</span> PRESS CHECK AGAIN FOR NEW QUERY
                </div>
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="idle-animation">
              <div className="pixel-character">
                <div className="character-sprite walk"></div>
                <div className="character-shadow"></div>
                <p className="pixel-text small idle-text">
                  <span className="blink">▸</span> Waiting for city input...
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="scanlines"></div>
        <div className="screen-flicker"></div>
      </div>

      <footer className="game-footer">
        <div className="footer-content">
          <button
            className="sound-toggle"
            onClick={() => {
              const enabled = soundEffects.toggle()
              setSoundEnabled(enabled)
              if (enabled) soundEffects.playBeep()
            }}
            title={soundEnabled ? 'Sound: ON' : 'Sound: OFF'}
          >
            {soundEnabled ? '🔊' : '🔇'}
          </button>
          <span className="pixel-text tiny">© 1995 RAINMAN SYSTEMS</span>
          <span className="footer-divider">•</span>
          <span className="pixel-text tiny">ALL RIGHTS RESERVED</span>
          <span className="footer-divider">•</span>
          <span className="pixel-text tiny blink">ONLINE</span>
        </div>
      </footer>

      {showGame && result && (
        <WeatherRunner
          weatherCode={result.weather_code}
          isRaining={result.is_raining}
          city={result.city}
          onClose={() => {
            setShowGame(false)
            soundEffects.playBeep()
          }}
        />
      )}
    </div>
  )
}

export default App