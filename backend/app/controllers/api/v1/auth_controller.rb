class Api::V1::AuthController < ApplicationController
  rate_limit to: 10, within: 1.minute, only: [ :login, :register ], with: -> { render json: { error: "Rate limit exceeded. Please try again later." }, status: :too_many_requests }

  before_action :authenticate_user!, only: [ :me, :update_profile ]

  # POST /api/v1/auth/register
  def register
    user = User.new(register_params)
    user.role = "customer" # force customer role for safety

    if user.save
      token = user.generate_jwt
      render json: { user: user.as_json(except: [ :password_digest ]), token: token }, status: :created
    else
      render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # POST /api/v1/auth/login
  def login
    user = User.find_by(email: params[:email])

    if user&.authenticate(params[:password])
      token = user.generate_jwt
      render json: { user: user.as_json(except: [ :password_digest ]), token: token }, status: :ok
    else
      render json: { error: "Invalid email or password" }, status: :unauthorized
    end
  end

  # GET /api/v1/auth/me
  def me
    render json: { user: current_user.as_json(except: [ :password_digest ]), addresses: current_user.addresses }, status: :ok
  end

  # PUT /api/v1/auth/profile
  def update_profile
    user = current_user
    if user.update(profile_params)
      render json: { user: user.as_json(except: [ :password_digest ]) }, status: :ok
    else
      render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def register_params
    params.permit(:name, :email, :password, :password_confirmation, :phone_number)
  end

  def profile_params
    params.permit(:name, :email, :password, :password_confirmation, :phone_number)
  end
end
