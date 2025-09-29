Rails.application.routes.draw do
  # API routes
  post "weather/check", to: "weather#check"
  get "weather/check", to: "weather#check"

  # Health check
  get "up" => "rails/health#show", as: :rails_health_check

  # Serve React app for all other routes
  get "*path", to: "application#fallback_index_html", constraints: ->(request) do
    !request.xhr? && request.format.html?
  end

  root to: "application#fallback_index_html"
end
