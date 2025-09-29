require 'httparty'

class RedditService
  include HTTParty
  base_uri 'https://www.reddit.com'

  def initialize(city)
    @city = city
    @city_normalized = normalize_city_name(city)
  end

  # Search for rain mentions in city-specific and general subreddits
  def search_rain_mentions
    mentions = []

    # Try city-specific subreddit first
    city_posts = search_subreddit(@city_normalized, 'rain OR raining OR rainy OR weather')
    mentions.concat(format_posts(city_posts, "r/#{@city_normalized}"))

    # Try alternate city names
    alternate_names = get_alternate_subreddit_names(@city)
    alternate_names.each do |alt_name|
      alt_posts = search_subreddit(alt_name, 'rain OR raining OR rainy')
      mentions.concat(format_posts(alt_posts, "r/#{alt_name}"))
      break if mentions.length >= 5 # Stop if we have enough
    end

    # If no city-specific mentions, search general weather subreddits
    if mentions.empty?
      general_posts = search_for_city_in_weather_subs(@city)
      mentions.concat(format_posts(general_posts, 'r/weather'))
    end

    mentions.take(10) # Return max 10 mentions
  end

  def has_rain_mentions?
    mentions = search_rain_mentions
    mentions.length >= 2 # At least 2 mentions suggests it might be raining
  end

  private

  def normalize_city_name(city)
    # Convert "New York" -> "newyork" or "nyc"
    normalized = city.downcase.gsub(/\s+/, '')

    # Handle common city name variations
    city_map = {
      'newyork' => 'nyc',
      'losangeles' => 'losangeles',
      'sanfrancisco' => 'sanfrancisco',
      'london' => 'london',
      'paris' => 'paris',
      'tokyo' => 'tokyo',
      'hongkong' => 'hongkong',
      'singapore' => 'singapore',
      'sydney' => 'sydney',
      'melbourne' => 'melbourne',
      'toronto' => 'toronto',
      'vancouver' => 'vancouver',
      'seattle' => 'seattle',
      'portland' => 'portland',
      'chicago' => 'chicago',
      'boston' => 'boston',
      'miami' => 'miami',
      'berlin' => 'berlin',
      'amsterdam' => 'amsterdam',
      'barcelona' => 'barcelona',
      'rome' => 'rome',
      'lisbon' => 'lisbon',
      'dublin' => 'dublin',
      'manchester' => 'manchester',
      'mumbai' => 'mumbai',
      'delhi' => 'delhi',
      'bangkok' => 'bangkok',
      'beijing' => 'beijing',
      'shanghai' => 'shanghai',
      'seoul' => 'seoul',
      'москва' => 'moscow',
      'sãopaulo' => 'saopaulo'
    }

    city_map[normalized] || normalized
  end

  def get_alternate_subreddit_names(city)
    # Return common variations for major cities
    alternates = {
      'New York' => ['newyorkcity', 'nyc', 'manhattan'],
      'Los Angeles' => ['losangeles', 'la'],
      'San Francisco' => ['sanfrancisco', 'sf', 'bayarea'],
      'London' => ['london', 'londonsocialclub'],
      'Paris' => ['paris', 'france'],
      'Tokyo' => ['tokyo', 'japan'],
      'São Paulo' => ['saopaulo', 'brasil']
    }

    alternates[city] || []
  end

  def search_subreddit(subreddit, query)
    begin
      response = self.class.get("/r/#{subreddit}/search.json", {
        query: {
          q: query,
          restrict_sr: 'on',
          sort: 'new',
          limit: 10,
          t: 'day' # Last 24 hours
        },
        headers: {
          'User-Agent' => 'RainmanApp/1.0'
        },
        timeout: 5
      })

      if response.success? && response['data']
        response['data']['children'] || []
      else
        []
      end
    rescue StandardError => e
      Rails.logger.error "Reddit API error for r/#{subreddit}: #{e.message}"
      []
    end
  end

  def search_for_city_in_weather_subs(city)
    weather_subs = ['weather', 'raining']

    weather_subs.each do |sub|
      begin
        response = self.class.get("/r/#{sub}/search.json", {
          query: {
            q: "#{city} rain",
            restrict_sr: 'on',
            sort: 'new',
            limit: 5,
            t: 'day'
          },
          headers: {
            'User-Agent' => 'RainmanApp/1.0'
          },
          timeout: 5
        })

        if response.success? && response['data'] && response['data']['children']&.any?
          return response['data']['children']
        end
      rescue StandardError => e
        Rails.logger.error "Reddit weather search error: #{e.message}"
      end
    end

    []
  end

  def format_posts(posts, source)
    posts.map do |post|
      data = post['data']
      next if data.nil?

      title = data['title']
      score = data['score']
      created = Time.at(data['created_utc']).strftime('%H:%M')

      # Build mention string
      mention = "#{source}: \"#{truncate(title, 80)}\""
      mention += " | #{score}↑ | #{created}"
      mention
    end.compact
  end

  def truncate(text, length)
    text.length > length ? "#{text[0...length]}..." : text
  end
end