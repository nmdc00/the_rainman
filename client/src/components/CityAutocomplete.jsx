import { useState, useEffect, useRef } from 'react'
import './CityAutocomplete.css'

const CityAutocomplete = ({ value, onChange, onSelect }) => {
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const timeoutRef = useRef(null)
  const wrapperRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchCities = async (query) => {
    if (query.length < 2) {
      setSuggestions([])
      return
    }

    setLoading(true)
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`
      )
      const data = await response.json()

      if (data.results) {
        setSuggestions(data.results)
        setShowSuggestions(true)
      } else {
        setSuggestions([])
      }
    } catch (error) {
      console.error('Geocoding error:', error)
      setSuggestions([])
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const newValue = e.target.value
    onChange(newValue)

    // Debounce API calls
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      fetchCities(newValue)
    }, 300)
  }

  const handleSelectCity = (city) => {
    const cityName = city.admin1
      ? `${city.name}, ${city.admin1}, ${city.country}`
      : `${city.name}, ${city.country}`

    onSelect(city.name)
    setShowSuggestions(false)
  }

  return (
    <div className="autocomplete-wrapper" ref={wrapperRef}>
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
        placeholder="NEW YORK, TOKYO, LONDON..."
        className="pixel-input"
        required
        autoComplete="off"
      />

      {showSuggestions && suggestions.length > 0 && (
        <ul className="autocomplete-suggestions">
          {suggestions.map((city, idx) => (
            <li
              key={`${city.id}-${idx}`}
              onClick={() => handleSelectCity(city)}
              className="autocomplete-item"
            >
              <span className="city-name">▸ {city.name}</span>
              {city.admin1 && <span className="city-region">, {city.admin1}</span>}
              <span className="city-country"> - {city.country}</span>
            </li>
          ))}
        </ul>
      )}

      {loading && (
        <div className="autocomplete-loading">
          <span className="blink">█</span> SEARCHING...
        </div>
      )}
    </div>
  )
}

export default CityAutocomplete