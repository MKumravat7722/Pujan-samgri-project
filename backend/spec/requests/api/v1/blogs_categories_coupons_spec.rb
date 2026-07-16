require "rails_helper"

RSpec.describe "Api::V1::BlogsCategoriesAndCoupons", type: :request do
  let!(:blog_post) { create(:blog_post, title: "Worship Tips", published_at: 1.day.ago) }
  let!(:draft_blog_post) { create(:blog_post, title: "Future Tips", published_at: 1.day.from_now) }
  
  let!(:parent_category) { create(:category, name: "Roots", parent_id: nil) }
  let!(:sub_category) { create(:category, name: "Leaves", parent_id: parent_category.id) }
  
  let!(:coupon) { create(:coupon, code: "DISCOUNT50", discount_type: "flat", discount_value: 50.0) }
  let!(:customer) { create(:user) }

  describe "GET /api/v1/blog_posts" do
    it "lists only published blog posts" do
      get api_v1_blog_posts_path

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.count).to eq(1)
      expect(json.first["title"]).to eq("Worship Tips")
    end

    it "shows detailed blog post info" do
      get api_v1_blog_post_path(blog_post.slug)

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["id"]).to eq(blog_post.id)
    end

    it "returns 404 for draft blog posts" do
      get api_v1_blog_post_path(draft_blog_post.slug)

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "GET /api/v1/categories" do
    it "returns root categories including subcategories" do
      get api_v1_categories_path

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.count).to eq(1)
      expect(json.first["name"]).to eq("Roots")
      expect(json.first["subcategories"].first["name"]).to eq("Leaves")
    end
  end

  describe "POST /api/v1/coupons/validate" do
    context "when authenticated" do
      it "returns valid: true and discount details for a correct coupon" do
        post api_v1_coupons_validate_path,
             params: { code: "DISCOUNT50", subtotal: 200.0 },
             headers: auth_headers(customer),
             as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json["valid"]).to eq(true)
        expect(json["discount_amount"].to_f).to eq(50.0)
      end

      it "returns valid: false for an invalid coupon" do
        post api_v1_coupons_validate_path,
             params: { code: "WRONG", subtotal: 200.0 },
             headers: auth_headers(customer),
             as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json["valid"]).to eq(false)
        expect(json).to have_key("error")
      end
    end

    context "when unauthenticated" do
      it "returns unauthorized status" do
        post api_v1_coupons_validate_path, params: { code: "DISCOUNT50" }, as: :json

        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
