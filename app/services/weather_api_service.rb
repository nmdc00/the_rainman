require 'httparty'

class WeatherApiService
  include HTTParty

  def initialize(latitude, longitude)
    @latitude = latitude
    @longitude = longitude
  end

  # Primary source: Open-Meteo (completely free, no API key!)
  def fetch_open_meteo_weather
    response = HTTParty.get('https://api.open-meteo.com/v1/forecast', query: {
      latitude: @latitude,
      longitude: @longitude,
      current_weather: true,
      hourly: 'precipitation,rain,showers,weathercode',
      timezone: 'auto',
      forecast_days: 1
    })

    if response.success?
      current = response['current_weather']
      hourly = response['hourly']

      {
        source: 'Open-Meteo',
        is_raining: is_raining_open_meteo?(current, hourly),
        weather_code: current['weathercode'],
        temperature: current['temperature'],
        precipitation: hourly['precipitation']&.first,
        details: interpret_weather_code(current['weathercode'])
      }
    else
      nil
    end
  rescue StandardError => e
    Rails.logger.error "Open-Meteo API error: #{e.message}"
    nil
  end

  # Fallback source: WeatherAPI.com (1 million free calls/month)
  # Note: Requires free API key from https://www.weatherapi.com/
  def fetch_weatherapi_com
    api_key = ENV['WEATHERAPI_KEY'] # Optional - only if you want this fallback
    return nil unless api_key

    response = HTTParty.get('https://api.weatherapi.com/v1/current.json', query: {
      key: api_key,
      q: "#{@latitude},#{@longitude}",
      aqi: 'no'
    })

    if response.success?
      current = response['current']
      {
        source: 'WeatherAPI.com',
        is_raining: current['precip_mm'].to_f > 0 || current['condition']['text'].downcase.include?('rain'),
        temperature: current['temp_c'],
        precipitation: current['precip_mm'],
        condition: current['condition']['text']
      }
    else
      nil
    end
  rescue StandardError => e
    Rails.logger.error "WeatherAPI.com error: #{e.message}"
    nil
  end

  # Check weather from all available sources
  def check_weather
    # Try Open-Meteo first (it's free and doesn't need a key!)
    weather = fetch_open_meteo_weather

    # If Open-Meteo fails, try WeatherAPI.com (if API key is set)
    weather ||= fetch_weatherapi_com

    weather
  end

  private

  # Open-Meteo uses WMO Weather interpretation codes
  def is_raining_open_meteo?(current, hourly)
    weather_code = current['weathercode'].to_i

    # WMO codes for rain:
    # 51, 53, 55: Drizzle
    # 61, 63, 65: Rain
    # 66, 67: Freezing Rain
    # 80, 81, 82: Rain showers
    # 95, 96, 99: Thunderstorms
    rain_codes = [51, 53, 55, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]

    # Check current weather code OR recent precipitation
    rain_codes.include?(weather_code) || (hourly['precipitation']&.compact&.any? { |p| p > 0 })
  end

  def interpret_weather_code(code)
    case code.to_i
    when 0
      "Clear sky"
    when 1, 2, 3
      "Partly cloudy"
    when 45, 48
      "Foggy"
    when 51, 53, 55
      "Drizzle"
    when 61, 63, 65
      "Rain"
    when 66, 67
      "Freezing rain"
    when 71, 73, 75
      "Snow"
    when 80, 81, 82
      "Rain showers"
    when 95, 96, 99
      "Thunderstorm"
    else
      "Unknown"
    end
  end
end