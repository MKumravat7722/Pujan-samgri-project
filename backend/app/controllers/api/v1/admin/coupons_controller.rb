class Api::V1::Admin::CouponsController < ApplicationController
  before_action :require_admin!
  before_action :set_coupon, only: [ :show, :update, :destroy ]

  # GET /api/v1/admin/coupons
  def index
    render json: Coupon.order(created_at: :desc), status: :ok
  end

  # GET /api/v1/admin/coupons/:id
  def show
    render json: @coupon, status: :ok
  end

  # POST /api/v1/admin/coupons
  def create
    coupon = Coupon.new(coupon_params)

    if coupon.save
      render json: coupon, status: :created
    else
      render json: { errors: coupon.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # PUT /api/v1/admin/coupons/:id
  def update
    if @coupon.update(coupon_params)
      render json: @coupon, status: :ok
    else
      render json: { errors: @coupon.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/admin/coupons/:id
  def destroy
    @coupon.destroy
    render json: { message: "Coupon deleted successfully" }, status: :ok
  end

  private

  def set_coupon
    @coupon = Coupon.find_by(id: params[:id])
    render json: { error: "Coupon not found" }, status: :not_found unless @coupon
  end

  def coupon_params
    params.permit(:code, :discount_type, :discount_value, :active, :start_date, :end_date, :usage_limit)
  end
end
