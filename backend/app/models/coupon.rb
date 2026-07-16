class Coupon < ApplicationRecord
  has_many :orders

  validates :code, presence: true, uniqueness: { case_sensitive: false }
  validates :discount_type, presence: true, inclusion: { in: %w[percentage flat] }
  validates :discount_value, presence: true, numericality: { greater_than: 0 }
  validates :active, inclusion: { in: [ true, false ] }
  validates :usage_count, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  # Check if coupon is currently valid
  def valid_for_use?
    return false unless active
    return false if start_date && start_date > Time.current
    return false if end_date && end_date < Time.current
    return false if usage_limit && usage_count >= usage_limit
    true
  end

  # Calculate discount amount
  def calculate_discount(subtotal)
    return 0.0 unless valid_for_use?

    if discount_type == "percentage"
      (subtotal * (discount_value / 100.0)).round(2)
    elsif discount_type == "flat"
      [ discount_value, subtotal ].min.to_f
    else
      0.0
    end
  end
end
