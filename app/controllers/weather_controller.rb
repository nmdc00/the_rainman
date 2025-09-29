class WeatherController < ApplicationController
  skip_before_action :verify_authenticity_token

  def index
  end

  def check
    city = params[:city]

    # Social media scraping service
    scraper = SocialMediaScraper.new(city)
    mentions = scraper.find_rain_mentions

    # Determine if it's raining based on mentions
    is_raining = scraper.is_raining?

    # Get weather details for sprite rendering
    weather_details = scraper.weather_details || {}

    render json: {
      city: city,
      is_raining: is_raining,
      mentions: mentions,
      result: true,
      weather_code: weather_details[:weather_code],
      temperature: weather_details[:temperature],
      condition: weather_details[:condition]
    }
  end
end
