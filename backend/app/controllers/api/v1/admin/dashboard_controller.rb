class Api::V1::Admin::DashboardController < ApplicationController
  before_action :require_admin!

  # GET /api/v1/admin/dashboard
  def index
    total_sales = Order.where(payment_status: "paid").sum(:total_amount).to_f
    total_orders = Order.count
    total_customers = User.where(role: "customer").count
    total_products = Product.count

    recent_orders = Order.order(created_at: :desc).limit(5).map do |order|
      order.as_json.merge(
        customer_name: order.user.name,
        item_count: order.order_items.sum(:quantity)
      )
    end

    low_stock_products = Product.where("inventory_quantity <= 5").limit(5).map do |p|
      p.as_json.merge(image_urls: p.image_urls)
    end

    order_status_counts = Order.group(:status).count

    render json: {
      stats: {
        total_sales: total_sales,
        total_orders: total_orders,
        total_customers: total_customers,
        total_products: total_products
      },
      recent_orders: recent_orders,
      low_stock_products: low_stock_products,
      order_status_counts: order_status_counts
    }, status: :ok
  end
end
