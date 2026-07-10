class Api::V1::CouponsController < ApplicationController
  before_action :authenticate_user!

  # POST /api/v1/coupons/validate
  def validate
    code = params[:code].to_s.strip
    subtotal = params[:subtotal].to_f

    coupon = Coupon.find_by(code: code)

    if coupon&.valid_for_use?
      discount = coupon.calculate_discount(subtotal)
      render json: {
        valid: true,
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value.to_f,
        discount_amount: discount
      }, status: :ok
    else
      render json: { valid: false, error: 'Coupon code is invalid, expired, or has reached its usage limit.' }, status: :ok
    end
  end
end
