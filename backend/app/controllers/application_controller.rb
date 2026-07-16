class ApplicationController < ActionController::API
  rescue_from ActiveRecord::RecordNotFound, with: :record_not_found
  rescue_from ActiveRecord::RecordInvalid, with: :record_invalid

  def current_user
    @current_user ||= authorize_request
  end

  def logged_in?
    current_user.present?
  end

  def authenticate_user!
    render json: { error: "Unauthorized access. Please log in." }, status: :unauthorized unless current_user
  end

  def require_admin!
    authenticate_user!
    return if performed? # Stop if already responded with unauthorized

    render json: { error: "Forbidden. Admin privileges required." }, status: :forbidden unless current_user.admin?
  end

  private

  # Decodes token from the Authorization header
  def authorize_request
    header = request.headers["Authorization"]
    return nil if header.blank?

    token = header.split(" ").last
    return nil if token.blank?

    decoded = User.decode_jwt(token)
    return nil unless decoded

    User.find_by(id: decoded[:user_id])
  rescue JWT::DecodeError
    nil
  end

  # Exception handlers
  def record_not_found(exception)
    render json: { error: "#{exception.model} not found" }, status: :not_found
  end

  def record_invalid(exception)
    render json: { errors: exception.record.errors.full_messages }, status: :unprocessable_entity
  end
end
