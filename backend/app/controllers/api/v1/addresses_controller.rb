class Api::V1::AddressesController < ApplicationController
  before_action :authenticate_user!
  before_action :set_address, only: [ :update, :destroy ]

  # GET /api/v1/addresses
  def index
    render json: current_user.addresses, status: :ok
  end

  # POST /api/v1/addresses
  def create
    address = current_user.addresses.new(address_params)

    if address.save
      render json: address, status: :created
    else
      render json: { errors: address.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # PUT /api/v1/addresses/:id
  def update
    if @address.update(address_params)
      render json: @address, status: :ok
    else
      render json: { errors: @address.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/v1/addresses/:id
  def destroy
    @address.destroy
    render json: { message: "Address deleted successfully" }, status: :ok
  end

  private

  def set_address
    @address = current_user.addresses.find_by(id: params[:id])
    render json: { error: "Address not found" }, status: :not_found unless @address
  end

  def address_params
    params.permit(:street_address, :city, :state, :postal_code, :country, :address_type, :is_default)
  end
end
