class Api::V1::ProductsController < ApplicationController
  before_action :authenticate_user!, only: [:create_review]

  # GET /api/v1/products
  def index
    products = Product.visible_to_customers

    # Filter by category slug or id
    if params[:category].present?
      category = Category.find_by(slug: params[:category]) || Category.find_by(id: params[:category])
      if category
        # Include products of this category and all its subcategories
        category_ids = [category.id] + category.subcategories.pluck(:id)
        products = products.where(category_id: category_ids)
      end
    end

    # Search by name or description
    if params[:search].present?
      products = products.where("name ILIKE ? OR description ILIKE ?", "%#{params[:search]}%", "%#{params[:search]}%")
    end

    # Price range filter
    if params[:min_price].present?
      products = products.where("price >= ?", params[:min_price].to_f)
    end
    if params[:max_price].present?
      products = products.where("price <= ?", params[:max_price].to_f)
    end

    # Custom attributes filter
    products = products.where(featured: true) if params[:featured] == 'true'
    products = products.where(best_selling: true) if params[:best_selling] == 'true'
    products = products.where(new_arrival: true) if params[:new_arrival] == 'true'

    # Sorting
    case params[:sort]
    when 'price_asc'
      products = products.order(price: :asc)
    when 'price_desc'
      products = products.order(price: :desc)
    when 'rating'
      products = products.order(average_rating: :desc)
    when 'newest'
      products = products.order(created_at: :desc)
    else
      products = products.order(created_at: :desc)
    end

    # Pagination (simple limit/offset for ease of use)
    limit = params[:limit].present? ? params[:limit].to_i : 20
    offset = params[:offset].present? ? params[:offset].to_i : 0
    total_count = products.count
    products = products.limit(limit).offset(offset)

    # Return serialized products with their image URLs
    serialized_products = products.map do |product|
      product.as_json.merge(image_urls: product.image_urls)
    end

    render json: { products: serialized_products, total_count: total_count }, status: :ok
  end

  # GET /api/v1/products/:slug_or_id
  def show
    product = Product.visible_to_customers.find_by(slug: params[:id]) || Product.visible_to_customers.find_by(id: params[:id])
    
    if product
      reviews = product.reviews.includes(:user).order(created_at: :desc).map do |review|
        review.as_json.merge(user_name: review.user.name)
      end

      related_products = Product.visible_to_customers.where(category_id: product.category_id)
                               .where.not(id: product.id)
                               .limit(4)
                               .map { |p| p.as_json.merge(image_urls: p.image_urls) }

      render json: {
        product: product.as_json.merge(image_urls: product.image_urls),
        category: product.category,
        reviews: reviews,
        related_products: related_products
      }, status: :ok
    else
      render json: { error: 'Product not found' }, status: :not_found
    end
  end

  # POST /api/v1/products/:id/reviews
  def create_review
    product = Product.visible_to_customers.find_by(id: params[:id])
    return render json: { error: 'Product not found' }, status: :not_found unless product

    review = product.reviews.new(review_params)
    review.user = current_user

    if review.save
      render json: review.as_json.merge(user_name: current_user.name), status: :created
    else
      render json: { errors: review.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def review_params
    params.permit(:rating, :comment, :title)
  end
end
