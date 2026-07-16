require "rails_helper"

RSpec.describe "Api::V1::Wishlists", type: :request do
  let!(:category) { create(:category) }
  let!(:product) { create(:product, category: category) }
  let!(:customer) { create(:user) }

  describe "GET /api/v1/wishlist" do
    context "when authenticated" do
      it "returns wishlist items" do
        WishlistItem.create!(user: customer, product: product)

        get api_v1_wishlist_index_path, headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json.count).to eq(1)
        expect(json.first["product_id"]).to eq(product.id)
      end
    end

    context "when unauthenticated" do
      it "denies access" do
        get api_v1_wishlist_index_path, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  describe "POST /api/v1/wishlist" do
    context "when authenticated" do
      it "adds product to wishlist successfully" do
        expect {
          post api_v1_wishlist_index_path, params: { product_id: product.id }, headers: auth_headers(customer), as: :json
        }.to change(WishlistItem, :count).by(1)

        expect(response).to have_http_status(:created)
      end

      it "prevents duplicate additions" do
        WishlistItem.create!(user: customer, product: product)

        expect {
          post api_v1_wishlist_index_path, params: { product_id: product.id }, headers: auth_headers(customer), as: :json
        }.not_to change(WishlistItem, :count)

        expect(response).to have_http_status(:unprocessable_entity)
      end
    end

    context "when unauthenticated" do
      it "denies access" do
        post api_v1_wishlist_index_path, params: { product_id: product.id }, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  describe "DELETE /api/v1/wishlist/:id" do
    context "when authenticated" do
      it "removes product from wishlist successfully" do
        wishlist_item = WishlistItem.create!(user: customer, product: product)

        expect {
          delete api_v1_wishlist_path(product.id), headers: auth_headers(customer), as: :json
        }.to change(WishlistItem, :count).by(-1)

        expect(response).to have_http_status(:ok)
      end

      it "returns 404 if item does not exist" do
        delete api_v1_wishlist_path(9999), headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:not_found)
      end
    end

    context "when unauthenticated" do
      it "denies access" do
        delete api_v1_wishlist_path(product.id), as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
