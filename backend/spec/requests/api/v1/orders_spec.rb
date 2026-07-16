require "rails_helper"

RSpec.describe "Api::V1::OrdersAndAdmin", type: :request do
  let!(:category) { create(:category, name: "Pooja Items", slug: "pooja-items") }
  let!(:product) do
    create(
      :product,
      name: "Camphor",
      slug: "camphor",
      price: 100.0,
      inventory_quantity: 10,
      category: category,
      sku: "POJ-CMP-100"
    )
  end

  let!(:customer) do
    create(
      :user,
      name: "Customer User",
      email: "customer@example.com",
      role: "customer"
    )
  end

  let!(:admin) do
    create(
      :user,
      :admin,
      name: "Admin User",
      email: "admin@example.com"
    )
  end

  let!(:address) do
    create(
      :address,
      user: customer,
      street_address: "123 Temple Road",
      city: "Delhi",
      state: "Delhi",
      postal_code: "110001",
      country: "India",
      address_type: "shipping"
    )
  end

  let!(:coupon) do
    create(
      :coupon,
      code: "SAVE20",
      discount_type: "percentage",
      discount_value: 20.0,
      active: true,
      start_date: 1.day.ago,
      end_date: 1.year.from_now,
      usage_limit: 100
    )
  end

  describe "Cart & Checkout (Orders API)" do
    before do
      # Add item to cart
      CartItem.create!(user: customer, product: product, quantity: 2)
    end

    context "when customer performs checkout" do
      it "creates an order, deducts stock, and clears the cart" do
        post api_v1_orders_path, params: {
          shipping_address_id: address.id,
          coupon_code: "SAVE20"
        }, headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["message"]).to eq("Order placed successfully")

        # Verify cart cleared
        expect(customer.cart_items.count).to eq(0)

        # Verify stock deducted (10 - 2 = 8)
        product.reload
        expect(product.inventory_quantity).to eq(8)

        # Verify total amount (100 * 2 = 200, 20% discount = 40, free shipping (> 500) is false, so +50 shipping fee = 210)
        expect(Order.last.total_amount.to_f).to eq(210.0)
      end

      it "fails checkout if product is out of stock" do
        product.update!(inventory_quantity: 1)

        post api_v1_orders_path, params: {
          shipping_address_id: address.id
        }, headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body)
        expect(json["error"]).to include("stock constraints")
      end

      it "fails checkout if address does not belong to the user" do
        other_user = create(:user, name: "Other", email: "other@example.com")
        other_address = create(
          :address,
          user: other_user,
          street_address: "Other Street",
          city: "City",
          state: "State",
          postal_code: "123",
          country: "India"
        )

        post api_v1_orders_path, params: {
          shipping_address_id: other_address.id
        }, headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:unprocessable_entity)
        expect(JSON.parse(response.body)["error"]).to eq("Valid shipping address required")
      end
    end
  end

  describe "Admin Authorization" do
    describe "GET /api/v1/admin/dashboard" do
      it "denies access to non-admin customers" do
        get api_v1_admin_dashboard_path, headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:forbidden)
        expect(JSON.parse(response.body)["error"]).to eq("Forbidden. Admin privileges required.")
      end

      it "allows access to admin users" do
        get api_v1_admin_dashboard_path, headers: auth_headers(admin), as: :json

        expect(response).to have_http_status(:ok)
      end
    end
  end
end
