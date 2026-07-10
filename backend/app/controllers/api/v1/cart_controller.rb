class Api::V1::CartController < ApplicationController
  before_action :authenticate_user!

  # GET /api/v1/cart
  def index
    cart_items = current_user.cart_items.includes(:product).map do |item|
      item.as_json.merge(
        product: item.product.as_json.merge(image_urls: item.product.image_urls)
      )
    end
    render json: cart_items, status: :ok
  end

  # POST /api/v1/cart
  def create
    product = Product.active.find_by(id: params[:product_id])
    return render json: { error: 'Product not found' }, status: :not_found unless product

    # Find existing cart item or build a new one
    cart_item = current_user.cart_items.find_by(product_id: product.id)
    quantity = params[:quantity].to_i

    if cart_item
      # If quantity is set to overwrite or add
      if params[:overwrite] == true || params[:overwrite] == 'true'
        cart_item.quantity = quantity
      else
        cart_item.quantity += quantity
      end
    else
      cart_item = current_user.cart_items.new(product_id: product.id, quantity: quantity)
    end

    if cart_item.quantity <= 0
      cart_item.destroy
      render json: { message: 'Item removed from cart' }, status: :ok
    elsif cart_item.save
      render json: cart_item.as_json.merge(
        product: cart_item.product.as_json.merge(image_urls: cart_item.product.image_urls)
      ), status: :ok
    else
      render json: { errors: cart_item.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/cart/:id
  def destroy
    cart_item = current_user.cart_items.find_by(id: params[:id])
    
    if cart_item
      cart_item.destroy
      render json: { message: 'Item removed from cart' }, status: :ok
    else
      render json: { error: 'Cart item not found' }, status: :not_found
    end
  end
end
