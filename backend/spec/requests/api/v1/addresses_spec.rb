require "rails_helper"

RSpec.describe "Api::V1::Addresses", type: :request do
  let!(:customer) { create(:user) }
  let!(:address) { create(:address, user: customer) }

  describe "GET /api/v1/addresses" do
    context "when authenticated" do
      it "returns a list of addresses belonging to the current user" do
        get api_v1_addresses_path, headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json.count).to eq(1)
        expect(json.first["id"]).to eq(address.id)
      end
    end

    context "when unauthenticated" do
      it "returns unauthorized status" do
        get api_v1_addresses_path, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  describe "POST /api/v1/addresses" do
    let(:valid_params) do
      {
        street_address: "456 Lotus Lane",
        city: "Mumbai",
        state: "Maharashtra",
        postal_code: "400001",
        country: "India",
        address_type: "shipping"
      }
    end

    context "when authenticated" do
      it "creates a new address successfully" do
        expect {
          post api_v1_addresses_path, params: valid_params, headers: auth_headers(customer), as: :json
        }.to change(Address, :count).by(1)

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["street_address"]).to eq("456 Lotus Lane")
        expect(json["user_id"]).to eq(customer.id)
      end

      it "returns 422 for invalid parameters" do
        post api_v1_addresses_path, params: valid_params.merge(street_address: ""), headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:unprocessable_entity)
      end
    end

    context "when unauthenticated" do
      it "returns unauthorized status" do
        post api_v1_addresses_path, params: valid_params, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  describe "PUT /api/v1/addresses/:id" do
    context "when authenticated" do
      it "updates the address details successfully" do
        put api_v1_address_path(address), params: { street_address: "New Address Road" }, headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json["street_address"]).to eq("New Address Road")
        address.reload
        expect(address.street_address).to eq("New Address Road")
      end

      it "returns 404 for an address belonging to another user" do
        other_user = create(:user)
        other_address = create(:address, user: other_user)

        put api_v1_address_path(other_address), params: { street_address: "Hacked Street" }, headers: auth_headers(customer), as: :json

        expect(response).to have_http_status(:not_found)
      end
    end

    context "when unauthenticated" do
      it "returns unauthorized status" do
        put api_v1_address_path(address), params: { street_address: "New Address Road" }, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  describe "DELETE /api/v1/addresses/:id" do
    context "when authenticated" do
      it "deletes the address successfully" do
        expect {
          delete api_v1_address_path(address), headers: auth_headers(customer), as: :json
        }.to change(Address, :count).by(-1)

        expect(response).to have_http_status(:ok)
      end

      it "returns 404 for an address belonging to another user" do
        other_user = create(:user)
        other_address = create(:address, user: other_user)

        expect {
          delete api_v1_address_path(other_address), headers: auth_headers(customer), as: :json
        }.not_to change(Address, :count)

        expect(response).to have_http_status(:not_found)
      end
    end

    context "when unauthenticated" do
      it "returns unauthorized status" do
        delete api_v1_address_path(address), as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
