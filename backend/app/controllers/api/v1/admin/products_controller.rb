class Api::V1::Admin::ProductsController < ApplicationController
  before_action :require_admin!
  before_action :set_product, only: [:show, :update, :destroy]

  # GET /api/v1/admin/products
  def index
    products = Product.order(created_at: :desc).map do |product|
      product.as_json.merge(
        image_urls: product.image_urls,
        category_name: product.category&.name
      )
    end
    render json: products, status: :ok
  end

  # GET /api/v1/admin/products/:id
  def show
    render json: @product.as_json.merge(image_urls: @product.image_urls), status: :ok
  end

  # POST /api/v1/admin/products
  def create
    product = Product.new(product_params.except(:images, :clear_images))

    if product.save
      if params[:images].present?
        # Handle uploading multiple images
        Array(params[:images]).each do |img|
          product.images.attach(img)
        end
      end

      render json: product.as_json.merge(image_urls: product.image_urls), status: :created
    else
      render json: { errors: product.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # PUT /api/v1/admin/products/:id
  def update
    if @product.update(product_params.except(:images, :clear_images))
      # If new images are uploaded, append them
      if params[:images].present?
        Array(params[:images]).each do |img|
          @product.images.attach(img)
        end
      end

      # Option to clear existing images
      if params[:clear_images] == 'true' || params[:clear_images] == true
        @product.images.purge
      end

      render json: @product.as_json.merge(image_urls: @product.image_urls), status: :ok
    else
      render json: { errors: @product.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/admin/products/:id
  def destroy
    @product.destroy
    render json: { message: 'Product deleted successfully' }, status: :ok
  end

  private

  def set_product
    @product = Product.find_by(id: params[:id])
    render json: { error: 'Product not found' }, status: :not_found unless @product
  end

  def product_params
    params.permit(
      :name, :slug, :description, :price, :compare_at_price, :sku,
      :inventory_quantity, :status, :featured, :best_selling, :new_arrival,
      :category_id, :clear_images, images: []
    )
  end
end
