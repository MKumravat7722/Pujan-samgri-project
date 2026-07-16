Rails.application.routes.draw do
  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      # Authentication
      post "auth/register", to: "auth#register"
      post "auth/login", to: "auth#login"
      get "auth/me", to: "auth#me"
      put "auth/profile", to: "auth#update_profile"

      # Products & Reviews
      resources :products, only: [ :index, :show ] do
        member do
          post "reviews", to: "products#create_review"
        end
      end

      # Categories
      resources :categories, only: [ :index ]

      # Cart
      resources :cart, only: [ :index, :create, :destroy ]

      # Wishlist
      resources :wishlist, only: [ :index, :create, :destroy ]

      # Addresses
      resources :addresses, only: [ :index, :create, :update, :destroy ]

      # Orders
      resources :orders, only: [ :index, :show, :create ]

      # Coupons validation
      post "coupons/validate", to: "coupons#validate"

      # Blog Posts
      resources :blog_posts, only: [ :index, :show ]

      # Admin Namespace
      namespace :admin do
        get "dashboard", to: "dashboard#index"
        resources :products
        resources :categories
        resources :orders, only: [ :index, :show, :update, :destroy ]
        resources :users, only: [ :index, :show, :update, :destroy ]
        resources :coupons
      end
    end
  end
end
