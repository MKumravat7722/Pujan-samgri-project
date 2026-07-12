class Api::V1::OrdersController < ApplicationController
  before_action :authenticate_user!

  # GET /api/v1/orders
  def index
    orders = current_user.orders.order(created_at: :desc).map do |order|
      order.as_json.merge(
        item_count: order.order_items.sum(:quantity)
      )
    end
    render json: orders, status: :ok
  end

  # GET /api/v1/orders/:id (order_number or id)
  def show
    order = current_user.orders.find_by(order_number: params[:id]) || current_user.orders.find_by(id: params[:id])

    if order
      order_items = order.order_items.includes(:product).map do |item|
        item.as_json.merge(
          product_name: item.product.name,
          product_sku: item.product.sku,
          image_url: item.product.image_urls.first
        )
      end

      render json: {
        order: order.as_json.merge(
          shipping_address: order.shipping_address,
          billing_address: order.billing_address
        ),
        order_items: order_items
      }, status: :ok
    else
      render json: { error: 'Order not found' }, status: :not_found
    end
  end

  # POST /api/v1/orders (Checkout)
  def create
    # Find shipping address
    shipping_address = current_user.addresses.find_by(id: params[:shipping_address_id])
    return render json: { error: 'Valid shipping address required' }, status: :unprocessable_entity unless shipping_address

    billing_address = current_user.addresses.find_by(id: params[:billing_address_id]) || shipping_address

    cart_items = current_user.cart_items.includes(:product)
    return render json: { error: 'Your cart is empty' }, status: :unprocessable_entity if cart_items.empty?

    # Calculate Totals
    subtotal = 0.0
    cart_items.each do |item|
      subtotal += item.product.price.to_f * item.quantity
    end

    # Check Coupon
    coupon = nil
    discount = 0.0
    if params[:coupon_code].present?
      coupon = Coupon.find_by(code: params[:coupon_code])
      if coupon&.valid_for_use?
        discount = coupon.calculate_discount(subtotal)
      else
        return render json: { error: 'Invalid or expired coupon' }, status: :unprocessable_entity
      end
    end

    # Shipping Fee (simple logic: free for orders over 500, else 50)
    shipping_fee = subtotal > 500.0 ? 0.0 : 50.0
    total = (subtotal - discount + shipping_fee).round(2)

    # Use transaction to ensure all db writes succeed or fail together
    ActiveRecord::Base.transaction do
      order = Order.new(
        user: current_user,
        shipping_address: shipping_address,
        billing_address: billing_address,
        total_amount: total,
        discount_amount: discount,
        shipping_fee: shipping_fee,
        # Temporarily forcing COD while online payments are disabled.
        # Original behavior: payment_method: params[:payment_method] || 'cod',
        # payment_status: params[:payment_method] == 'cod' ? 'pending' : 'paid',
        payment_method: 'cod',
        payment_status: 'pending', # cash orders remain pending until delivery
        status: 'pending',
        coupon: coupon
      )

      order.save!

      # Create Order Items and decrease stock
      cart_items.each do |item|
        product = item.product
        
        # Check stock availability
        if product.inventory_quantity < item.quantity
          raise ActiveRecord::Rollback, "Product #{product.name} is out of stock or does not have enough inventory."
        end

        order.order_items.create!(
          product: product,
          quantity: item.quantity,
          price: product.price
        )

        # Deduct inventory
        product.update!(inventory_quantity: product.inventory_quantity - item.quantity)
      end

      # Increment coupon usage count if applied
      if coupon
        coupon.increment!(:usage_count)
      end

      # Clear cart
      current_user.cart_items.destroy_all

      render json: { message: 'Order placed successfully', order_number: order.order_number, order: order }, status: :created
      return
    end

    # If transaction rolled back due to error (e.g. out of stock), handle return
    render json: { error: 'Could not place order due to stock constraints.' }, status: :unprocessable_entity
  rescue => e
    render json: { error: "Failed to place order: #{e.message}" }, status: :unprocessable_entity
  end
end
