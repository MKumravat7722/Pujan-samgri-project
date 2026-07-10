class Address < ApplicationRecord
  belongs_to :user

  validates :street_address, presence: true
  validates :city, presence: true
  validates :state, presence: true
  validates :postal_code, presence: true
  validates :country, presence: true
  validates :address_type, presence: true, inclusion: { in: %w[shipping billing] }

  # Ensure only one default address exists per address_type for a user
  before_save :manage_defaults, if: :is_default?

  private

  def manage_defaults
    Address.where(user_id: user_id, address_type: address_type, is_default: true)
           .where.not(id: id)
           .update_all(is_default: false)
  end
end
