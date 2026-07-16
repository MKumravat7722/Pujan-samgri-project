class Api::V1::Admin::CategoriesController < ApplicationController
  before_action :require_admin!
  before_action :set_category, only: [ :show, :update, :destroy ]

  # GET /api/v1/admin/categories
  def index
    categories = Category.order(created_at: :desc).map do |category|
      category.as_json.merge(
        parent_name: category.parent_category&.name
      )
    end
    render json: categories, status: :ok
  end

  # GET /api/v1/admin/categories/:id
  def show
    render json: @category, status: :ok
  end

  # POST /api/v1/admin/categories
  def create
    category = Category.new(category_params)

    if category.save
      render json: category, status: :created
    else
      render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # PUT /api/v1/admin/categories/:id
  def update
    if @category.update(category_params)
      render json: @category, status: :ok
    else
      render json: { errors: @category.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/admin/categories/:id
  def destroy
    @category.destroy
    render json: { message: "Category deleted successfully" }, status: :ok
  end

  private

  def set_category
    @category = Category.find_by(id: params[:id])
    render json: { error: "Category not found" }, status: :not_found unless @category
  end

  def category_params
    params.permit(:name, :slug, :description, :parent_id)
  end
end
