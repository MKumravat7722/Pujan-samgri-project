require "rails_helper"

RSpec.describe "Api::V1::AdminOperations", type: :request do
  let!(:admin) { create(:user, :admin) }
  let!(:customer) { create(:user) }
  
  let!(:category) { create(:category) }
  let!(:product) { create(:product, category: category) }
  let!(:coupon) { create(:coupon) }
  let!(:address) { create(:address, user: customer) }
  
  let!(:order) do
    Order.create!(
      user: customer,
      order_number: "ORD12345",
      status: "pending",
      total_amount: 150.00,
      shipping_address_id: address.id,
      payment_method: "cod",
      payment_status: "pending"
    )
  end

  describe "Admin Dashboard" do
    it "allows access to admin and returns stats" do
      get api_v1_admin_dashboard_path, headers: auth_headers(admin), as: :json
      
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json).to have_key("stats")
    end

    it "denies access to regular customer" do
      get api_v1_admin_dashboard_path, headers: auth_headers(customer), as: :json
      
      expect(response).to have_http_status(:forbidden)
    end
  end

  describe "Admin Products CRUD" do
    it "creates a new product" do
      post api_v1_admin_products_path,
           params: { name: "New Incense", slug: "new-incense", price: 90.0, category_id: category.id },
           headers: auth_headers(admin),
           as: :json

      expect(response).to have_http_status(:created)
      expect(Product.last.name).to eq("New Incense")
    end

    it "updates a product" do
      put api_v1_admin_product_path(product),
          params: { name: "Updated Agarbatti" },
          headers: auth_headers(admin),
          as: :json

      expect(response).to have_http_status(:ok)
      product.reload
      expect(product.name).to eq("Updated Agarbatti")
    end

    it "deletes a product" do
      expect {
        delete api_v1_admin_product_path(product), headers: auth_headers(admin), as: :json
      }.to change(Product, :count).by(-1)

      expect(response).to have_http_status(:ok)
    end
  end

  describe "Admin Categories CRUD" do
    it "creates a new category" do
      post api_v1_admin_categories_path,
           params: { name: "New Category", slug: "new-cat" },
           headers: auth_headers(admin),
           as: :json

      expect(response).to have_http_status(:created)
      expect(Category.last.name).to eq("New Category")
    end

    it "updates a category" do
      put api_v1_admin_category_path(category),
          params: { name: "Updated Category" },
          headers: auth_headers(admin),
          as: :json

      expect(response).to have_http_status(:ok)
      category.reload
      expect(category.name).to eq("Updated Category")
    end

    it "deletes a category" do
      expect {
        delete api_v1_admin_category_path(category), headers: auth_headers(admin), as: :json
      }.to change(Category, :count).by(-1)

      expect(response).to have_http_status(:ok)
    end
  end

  describe "Admin Coupons CRUD" do
    it "creates a new coupon" do
      post api_v1_admin_coupons_path,
           params: { code: "BIGDEAL", discount_type: "percentage", discount_value: 30.0, usage_limit: 10 },
           headers: auth_headers(admin),
           as: :json

      expect(response).to have_http_status(:created)
      expect(Coupon.last.code).to eq("BIGDEAL")
    end

    it "deletes a coupon" do
      expect {
        delete api_v1_admin_coupon_path(coupon), headers: auth_headers(admin), as: :json
      }.to change(Coupon, :count).by(-1)

      expect(response).to have_http_status(:ok)
    end
  end

  describe "Admin Orders Management" do
    it "lists all orders" do
      get api_v1_admin_orders_path, headers: auth_headers(admin), as: :json

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.count).to eq(1)
    end

    it "updates order status" do
      put api_v1_admin_order_path(order),
          params: { status: "shipped" },
          headers: auth_headers(admin),
          as: :json

      expect(response).to have_http_status(:ok)
      order.reload
      expect(order.status).to eq("shipped")
    end

    it "deletes an order" do
      expect {
        delete api_v1_admin_order_path(order), headers: auth_headers(admin), as: :json
      }.to change(Order, :count).by(-1)

      expect(response).to have_http_status(:ok)
    end
  end

  describe "Admin Users Management" do
    it "lists all users" do
      get api_v1_admin_users_path, headers: auth_headers(admin), as: :json

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.count).to eq(2) # admin and customer
    end

    it "updates a user's role safely" do
      put api_v1_admin_user_path(customer),
          params: { role: "admin" },
          headers: auth_headers(admin),
          as: :json

      expect(response).to have_http_status(:ok)
      customer.reload
      expect(customer.role).to eq("admin")
    end

    it "prevents an admin from deleting themselves" do
      delete api_v1_admin_user_path(admin), headers: auth_headers(admin), as: :json

      expect(response).to have_http_status(:unprocessable_entity)
      expect(JSON.parse(response.body)["error"]).to eq("You cannot delete yourself")
    end
  end
end
