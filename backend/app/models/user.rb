class User < ApplicationRecord
  has_secure_password

  has_many :addresses, dependent: :destroy
  has_many :orders, dependent: :destroy
  has_many :reviews, dependent: :destroy
  has_many :cart_items, dependent: :destroy
  has_many :wishlist_items, dependent: :destroy
  has_many :wishlisted_products, through: :wishlist_items, source: :product

  validates :name, presence: true
  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :role, presence: true, inclusion: { in: %w[customer admin] }
  validates :password, presence: true, length: { minimum: 6 }, if: :password_required?

  # Check if password is required for validation (only on creation or if updating password)
  def password_required?
    new_record? || password.present?
  end

  def admin?
    role == 'admin'
  end

  def customer?
    role == 'customer'
  end

  # Generate JWT Token for user
  def generate_jwt
    payload = {
      user_id: id,
      email: email,
      role: role,
      exp: 7.days.from_now.to_i
    }
    # Secret key should be configured in credentials or env, fallback for development
    secret_key = Rails.application.credentials.secret_key_base || ENV['JWT_SECRET_KEY'] || 'fallback_secret_key'
    JWT.encode(payload, secret_key, 'HS256')
  end

  # Decode JWT Token
  def self.decode_jwt(token)
    secret_key = Rails.application.credentials.secret_key_base || ENV['JWT_SECRET_KEY'] || 'fallback_secret_key'
    decoded = JWT.decode(token, secret_key, true, { algorithm: 'HS256' })[0]
    HashWithIndifferentAccess.new(decoded)
  rescue JWT::DecodeError
    nil
  end
end
