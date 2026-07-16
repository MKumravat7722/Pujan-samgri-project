class Api::V1::Admin::OrdersController < ApplicationController
  before_action :require_admin!
  before_action :set_order, only: [ :show, :update, :destroy ]

  # GET /api/v1/admin/orders
  def index
    orders = Order.order(created_at: :desc).map do |order|
      order.as_json.merge(
        customer_name: order.user.name,
        item_count: order.order_items.sum(:quantity)
      )
    end
    render json: orders, status: :ok
  end

  # GET /api/v1/admin/orders/:id
  def show
    order_items = @order.order_items.includes(:product).map do |item|
      item.as_json.merge(
        product_name: item.product.name,
        product_sku: item.product.sku
      )
    end

    render json: {
      order: @order.as_json.merge(
        user: @order.user.as_json(only: [ :name, :email, :phone_number ]),
        shipping_address: @order.shipping_address,
        billing_address: @order.billing_address
      ),
      order_items: order_items
    }, status: :ok
  end

  # PUT /api/v1/admin/orders/:id
  def update
    if @order.update(order_params)
      render json: @order, status: :ok
    else
      render json: { errors: @order.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/admin/orders/:id
  def destroy
    @order.destroy
    render json: { message: "Order deleted successfully" }, status: :ok
  end

  private

  def set_order
    @order = Order.find_by(id: params[:id])
    render json: { error: "Order not found" }, status: :not_found unless @order
  end

  def order_params
    params.permit(:status, :payment_status)
  end
end
