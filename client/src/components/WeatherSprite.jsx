import { useEffect, useState } from 'react'
import './WeatherSprite.css'

const WeatherSprite = ({ weatherCode, isRaining }) => {
  const [sprite, setSprite] = useState('sunny')

  useEffect(() => {
    // Determine sprite based on weather code
    if (isRaining) {
      if ([95, 96, 99].includes(weatherCode)) {
        setSprite('thunder')
      } else if ([80, 81, 82].includes(weatherCode)) {
        setSprite('shower')
      } else if ([51, 53, 55].includes(weatherCode)) {
        setSprite('drizzle')
      } else {
        setSprite('rain')
      }
    } else {
      if ([71, 73, 75].includes(weatherCode)) {
        setSprite('snow')
      } else if ([45, 48].includes(weatherCode)) {
        setSprite('fog')
      } else if ([1, 2, 3].includes(weatherCode)) {
        setSprite('cloudy')
      } else {
        setSprite('sunny')
      }
    }
  }, [weatherCode, isRaining])

  const renderSprite = () => {
    switch (sprite) {
      case 'thunder':
        return (
          <div className="sprite-container">
            <div className="thunder-cloud">
              <span className="cloud-emoji">⛈️</span>
              <div className="lightning-bolt">⚡</div>
            </div>
          </div>
        )

      case 'rain':
        return (
          <div className="sprite-container">
            <div className="rain-cloud bounce">
              <span className="umbrella-emoji">☔</span>
              <div className="rain-drops-multi">
                <span>💧</span>
                <span>💧</span>
                <span>💧</span>
              </div>
            </div>
          </div>
        )

      case 'shower':
        return (
          <div className="sprite-container">
            <div className="shower-sprite">
              <span className="cloud-emoji">🌧️</span>
              <div className="shower-drops">
                <span>💧</span>
                <span>💧</span>
              </div>
            </div>
          </div>
        )

      case 'drizzle':
        return (
          <div className="sprite-container">
            <div className="drizzle-sprite">
              <span className="cloud-emoji">🌦️</span>
              <div className="drizzle-drops">
                <span>💧</span>
              </div>
            </div>
          </div>
        )

      case 'snow':
        return (
          <div className="sprite-container">
            <div className="snow-sprite rotate-slow">
              <span className="snow-emoji">❄️</span>
              <div className="snowflakes">
                <span>❄</span>
                <span>❄</span>
                <span>❄</span>
              </div>
            </div>
          </div>
        )

      case 'fog':
        return (
          <div className="sprite-container">
            <div className="fog-sprite">
              <span className="fog-emoji">🌫️</span>
              <div className="fog-waves">
                <div className="fog-wave"></div>
                <div className="fog-wave"></div>
              </div>
            </div>
          </div>
        )

      case 'cloudy':
        return (
          <div className="sprite-container">
            <div className="cloudy-sprite float">
              <span className="cloud-emoji">⛅</span>
            </div>
          </div>
        )

      case 'sunny':
      default:
        return (
          <div className="sprite-container">
            <div className="sunny-sprite">
              <div className="sun-icon rotate">☀️</div>
              <div className="sun-rays"></div>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="weather-sprite-wrapper">
      {renderSprite()}
    </div>
  )
}

export default WeatherSprite