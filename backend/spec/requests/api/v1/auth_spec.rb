require "rails_helper"

RSpec.describe "Api::V1::Auths", type: :request do
  let(:valid_attributes) do
    {
      name: "RSpec Test User",
      email: "rspec_test@example.com",
      password: "password123",
      password_confirmation: "password123",
      phone_number: "9999999999"
    }
  end

  let!(:user) do
    User.create!(
      name: "Existing User",
      email: "existing_user@example.com",
      password: "password123",
      role: "customer"
    )
  end

  describe "POST /api/v1/auth/register" do
    context "with valid parameters" do
      it "registers a new user and returns a token" do
        expect {
          post api_v1_auth_register_path, params: valid_attributes, as: :json
        }.to change(User, :count).by(1)

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json).to have_key("token")
        expect(json).to have_key("user")
        expect(json["user"]["name"]).to eq("RSpec Test User")
        expect(json["user"]["role"]).to eq("customer")
        expect(json["user"]["password_digest"]).to be_nil
      end
    end

    context "with invalid parameters" do
      it "returns validation errors" do
        post api_v1_auth_register_path, params: valid_attributes.merge(email: ""), as: :json

        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body)
        expect(json).to have_key("errors")
      end
    end
  end

  describe "POST /api/v1/auth/login" do
    context "with correct credentials" do
      it "logs in the user and returns a token" do
        post api_v1_auth_login_path, params: { email: user.email, password: "password123" }, as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json).to have_key("token")
        expect(json["user"]["email"]).to eq(user.email)
      end
    end

    context "with incorrect credentials" do
      it "returns unauthorized status" do
        post api_v1_auth_login_path, params: { email: user.email, password: "wrongpassword" }, as: :json

        expect(response).to have_http_status(:unauthorized)
        json = JSON.parse(response.body)
        expect(json["error"]).to eq("Invalid email or password")
      end
    end
  end

  describe "GET /api/v1/auth/me" do
    context "when authenticated" do
      it "returns user details and addresses" do
        get api_v1_auth_me_path, headers: auth_headers(user), as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json).to have_key("user")
        expect(json).to have_key("addresses")
        expect(json["user"]["id"]).to eq(user.id)
      end
    end

    context "when unauthenticated" do
      it "returns unauthorized status" do
        get api_v1_auth_me_path, as: :json

        expect(response).to have_http_status(:unauthorized)
        json = JSON.parse(response.body)
        expect(json["error"]).to eq("Unauthorized access. Please log in.")
      end
    end
  end

  describe "PUT /api/v1/auth/profile" do
    context "when authenticated" do
      it "updates user profile details" do
        put api_v1_auth_profile_path, params: { name: "New Name", phone_number: "7777777777" }, headers: auth_headers(user), as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json["user"]["name"]).to eq("New Name")
        expect(json["user"]["phone_number"]).to eq("7777777777")
        user.reload
        expect(user.name).to eq("New Name")
      end
    end

    context "when unauthenticated" do
      it "returns unauthorized status" do
        put api_v1_auth_profile_path, params: { name: "New Name" }, as: :json

        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
