require 'httparty'

class SocialMediaScraper
  def initialize(city)
    @city = city
    @weather_data = nil
    @location_data = nil
  end

  def find_rain_mentions
    # Get city coordinates using free geocoding
    geocoder = GeocodingService.new(@city)
    @location_data = geocoder.get_coordinates

    unless @location_data
      return ["❌ City not found. Try: 'New York', 'London', 'Tokyo'"]
    end

    # Get weather data from free APIs
    weather_service = WeatherApiService.new(@location_data[:latitude], @location_data[:longitude])
    @weather_data = weather_service.check_weather

    unless @weather_data
      return ["⚠️ Weather data unavailable. Please try again."]
    end

    # Generate mentions combining weather data + Reddit
    all_mentions = []

    # Add weather API mentions
    all_mentions.concat(generate_weather_mentions)

    # Add Reddit mentions (real community posts!)
    reddit_mentions = fetch_reddit_mentions
    if reddit_mentions.any?
      all_mentions << "📱 REDDIT COMMUNITY REPORTS:"
      all_mentions.concat(reddit_mentions)
    end

    all_mentions
  end

  def is_raining?
    @weather_data&.dig(:is_raining) || false
  end

  def location_info
    return nil unless @location_data

    {
      name: @location_data[:name],
      country: @location_data[:country],
      region: @location_data[:admin1],
      latitude: @location_data[:latitude],
      longitude: @location_data[:longitude]
    }
  end

  def weather_details
    return nil unless @weather_data

    {
      source: @weather_data[:source],
      temperature: @weather_data[:temperature],
      condition: @weather_data[:details] || @weather_data[:condition],
      precipitation: @weather_data[:precipitation],
      weather_code: @weather_data[:weather_code]
    }
  end

  private

  def generate_weather_mentions
    mentions = []
    location_name = @location_data[:name]
    temp = @weather_data[:temperature]
    condition = @weather_data[:details] || @weather_data[:condition]

    if is_raining?
      # Generate realistic rain-related mentions
      mentions << "🌧️ Weather station reports: #{condition} in #{location_name}"
      mentions << "📍 Live weather: Current precipitation detected at #{temp}°C"
      mentions << "🌂 #{location_name} residents advised to carry umbrellas"

      # Add precipitation-specific mentions
      if @weather_data[:precipitation]
        mentions << "💧 Precipitation level: #{@weather_data[:precipitation]}mm in the last hour"
      end

      # Add weather code specific details
      case @weather_data[:weather_code]
      when 61, 63, 65
        mentions << "🌧️ Moderate to heavy rain reported across #{location_name}"
      when 51, 53, 55
        mentions << "🌦️ Light drizzle and overcast skies in #{location_name}"
      when 80, 81, 82
        mentions << "⛈️ Scattered rain showers moving through #{location_name}"
      when 95, 96, 99
        mentions << "⚡ Thunderstorm warning for #{location_name} area"
      end
    else
      # Generate non-rain weather mentions
      mentions << "☀️ Weather station reports: #{condition} in #{location_name}"
      mentions << "📍 Live weather: No precipitation at #{temp}°C"
      mentions << "🌤️ Clear conditions across #{location_name}"
    end

    # Add data source credit
    mentions << "📊 Data from #{@weather_data[:source]} (updated in real-time)"

    mentions
  end

  def fetch_reddit_mentions
    begin
      reddit_service = RedditService.new(@location_data[:name])
      reddit_mentions = reddit_service.search_rain_mentions

      # Limit to 3 most relevant Reddit posts
      reddit_mentions.take(3)
    rescue StandardError => e
      Rails.logger.error "Reddit fetch error: #{e.message}"
      []
    end
  end
end