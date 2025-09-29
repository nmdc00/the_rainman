require 'httparty'

class GeocodingService
  include HTTParty
  base_uri 'https://geocoding-api.open-meteo.com'

  def initialize(city)
    @city = city
  end

  def get_coordinates
    # Use Open-Meteo's free geocoding API (no key required!)
    response = self.class.get('/v1/search', query: {
      name: @city,
      count: 1,
      language: 'en',
      format: 'json'
    })

    if response.success? && response['results']&.any?
      result = response['results'].first
      {
        latitude: result['latitude'],
        longitude: result['longitude'],
        name: result['name'],
        country: result['country'],
        admin1: result['admin1'] # State/region
      }
    else
      nil
    end
  rescue StandardError => e
    Rails.logger.error "Geocoding error: #{e.message}"
    nil
  end
end