require "rails_helper"

RSpec.describe "Api::V1::Products", type: :request do
  let!(:category) { create(:category, name: "Incense", slug: "incense") }
  let!(:active_product) do
    create(
      :product,
      name: "Agarbatti",
      slug: "agarbatti",
      price: 50.0,
      inventory_quantity: 100,
      category: category,
      featured: true,
      best_selling: true,
      new_arrival: true,
      status: "active"
    )
  end

  let!(:inactive_product) do
    create(
      :product,
      name: "Old Agarbatti",
      slug: "old-agarbatti",
      status: "draft"
    )
  end

  let!(:customer) { create(:user) }

  describe "GET /api/v1/products" do
    it "lists only active products" do
      get api_v1_products_path

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["total_count"]).to eq(1)
      expect(json["products"].first["name"]).to eq("Agarbatti")
    end

    it "filters products by category slug" do
      get api_v1_products_path, params: { category: "incense" }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["total_count"]).to eq(1)
    end

    it "filters products by search query" do
      get api_v1_products_path, params: { search: "Agarbatti" }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["total_count"]).to eq(1)
    end

    it "filters products by price range" do
      get api_v1_products_path, params: { min_price: 10, max_price: 60 }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["total_count"]).to eq(1)
    end

    it "filters by custom attributes (featured, best_selling, new_arrival)" do
      get api_v1_products_path, params: { featured: "true", best_selling: "true", new_arrival: "true" }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["total_count"]).to eq(1)
    end
  end

  describe "GET /api/v1/products/:slug_or_id" do
    it "returns product details, reviews, and related products" do
      get api_v1_product_path(active_product.slug)

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["product"]["id"]).to eq(active_product.id)
      expect(json).to have_key("reviews")
      expect(json).to have_key("related_products")
    end

    it "returns 404 for missing or draft products" do
      get api_v1_product_path("nonexistent")
      expect(response).to have_http_status(:not_found)

      get api_v1_product_path(inactive_product.slug)
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "POST /api/v1/products/:id/reviews" do
    context "when authenticated" do
      it "creates a new review for the product" do
        expect {
          post reviews_api_v1_product_path(active_product),
               params: { rating: 5, comment: "Amazing fragrance!", title: "Great Product" },
               headers: auth_headers(customer),
               as: :json
        }.to change(Review, :count).by(1)

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["rating"]).to eq(5)
        expect(json["comment"]).to eq("Amazing fragrance!")
      end

      it "returns 422 if review parameters are invalid" do
        post reviews_api_v1_product_path(active_product),
             params: { rating: nil },
             headers: auth_headers(customer),
             as: :json

        expect(response).to have_http_status(:unprocessable_entity)
      end
    end

    context "when unauthenticated" do
      it "returns unauthorized status" do
        post reviews_api_v1_product_path(active_product),
             params: { rating: 5 },
             as: :json

        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
