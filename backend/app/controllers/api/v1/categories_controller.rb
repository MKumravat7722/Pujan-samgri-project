class Api::V1::CategoriesController < ApplicationController
  # GET /api/v1/categories
  def index
    # Fetch root categories (parent_id is nil)
    root_categories = Category.where(parent_id: nil).includes(:subcategories)
    
    serialized_categories = root_categories.map do |category|
      category.as_json.merge(
        subcategories: category.subcategories.as_json
      )
    end

    render json: serialized_categories, status: :ok
  end
end
