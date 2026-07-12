class Api::V1::WishlistController < ApplicationController
  before_action :authenticate_user!

  # GET /api/v1/wishlist
  def index
    wishlist_items = current_user.wishlist_items.includes(:product).map do |item|
      item.as_json.merge(
        product: item.product.as_json.merge(image_urls: item.product.image_urls)
      )
    end
    render json: wishlist_items, status: :ok
  end

  # POST /api/v1/wishlist
  def create
    product = Product.visible_to_customers.find_by(id: params[:product_id])
    return render json: { error: 'Product not found' }, status: :not_found unless product

    wishlist_item = current_user.wishlist_items.new(product_id: product.id)

    if wishlist_item.save
      render json: wishlist_item.as_json.merge(
        product: wishlist_item.product.as_json.merge(image_urls: wishlist_item.product.image_urls)
      ), status: :created
    else
      render json: { errors: wishlist_item.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/wishlist/:product_id
  def destroy
    wishlist_item = current_user.wishlist_items.find_by(product_id: params[:id])
    
    if wishlist_item
      wishlist_item.destroy
      render json: { message: 'Product removed from wishlist' }, status: :ok
    else
      render json: { error: 'Wishlist item not found' }, status: :not_found
    end
  end
end
