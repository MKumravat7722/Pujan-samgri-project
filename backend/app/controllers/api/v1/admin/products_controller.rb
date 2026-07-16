class Api::V1::Admin::ProductsController < ApplicationController
  before_action :require_admin!
  before_action :set_product, only: [ :show, :update, :destroy ]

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
      unless attach_images(product)
        return render json: { errors: product.errors.full_messages }, status: :unprocessable_entity
      end

      render json: product.as_json.merge(image_urls: product.image_urls), status: :created
    else
      render json: { errors: product.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # PUT /api/v1/admin/products/:id
  def update
    if @product.update(product_params.except(:images, :clear_images))
      if params[:images].present? && !attach_images(@product)
        return render json: { errors: @product.errors.full_messages }, status: :unprocessable_entity
      end

      if params[:clear_images] == "true" || params[:clear_images] == true
        @product.images.purge
      end

      render json: @product.as_json.merge(image_urls: @product.image_urls), status: :ok
    else
      render json: { errors: @product.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/admin/products/:id
  def destroy
    if @product.destroy
      render json: { message: "Product deleted successfully" }, status: :ok
    else
      render json: { errors: @product.errors.full_messages.presence || [ "Unable to delete product" ] }, status: :unprocessable_entity
    end
  rescue ActiveRecord::InvalidForeignKey => e
    render json: { errors: [ e.message ] }, status: :unprocessable_entity
  end

  private

  def set_product
    @product = Product.find_by(id: params[:id])
    render json: { error: "Product not found" }, status: :not_found unless @product
  end

  def attach_images(record)
    return true unless params[:images].present?

    Array(params[:images]).each do |img|
      next if img.blank? || (img.respond_to?(:size) && img.size.zero?)
      record.images.attach(img)
    end

    true
  rescue StandardError => e
    record.errors.add(:images, "failed to upload: #{e.message}")
    false
  end

  def product_params
    params.permit(
      :name, :slug, :description, :price, :compare_at_price, :sku,
      :inventory_quantity, :status, :featured, :best_selling, :new_arrival,
      :category_id, :clear_images, images: []
    )
  end
end
