class Api::V1::Admin::UsersController < ApplicationController
  before_action :require_admin!
  before_action :set_user, only: [ :show, :update, :destroy ]

  # GET /api/v1/admin/users
  def index
    users = User.order(created_at: :desc).map do |user|
      user.as_json(except: [ :password_digest ]).merge(
        order_count: user.orders.count
      )
    end
    render json: users, status: :ok
  end

  # GET /api/v1/admin/users/:id
  def show
    render json: {
      user: @user.as_json(except: [ :password_digest ]),
      addresses: @user.addresses,
      orders: @user.orders.order(created_at: :desc)
    }, status: :ok
  end

  # PUT /api/v1/admin/users/:id
  def update
    @user.role = params[:role] if params[:role].present?
    if @user.update(user_params)
      render json: @user.as_json(except: [ :password_digest ]), status: :ok
    else
      render json: { errors: @user.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/admin/users/:id
  def destroy
    if @user == current_user
      return render json: { error: "You cannot delete yourself" }, status: :unprocessable_entity
    end

    @user.destroy
    render json: { message: "User deleted successfully" }, status: :ok
  end

  private

  def set_user
    @user = User.find_by(id: params[:id])
    render json: { error: "User not found" }, status: :not_found unless @user
  end

  def user_params
    params.permit(:name, :email, :phone_number)
  end
end
