class Order < ApplicationRecord
  belongs_to :user
  belongs_to :coupon, optional: true
  belongs_to :shipping_address, class_name: "Address", foreign_key: "shipping_address_id"
  belongs_to :billing_address, class_name: "Address", foreign_key: "billing_address_id", optional: true
  has_many :order_items, dependent: :destroy
  has_many :products, through: :order_items

  validates :order_number, presence: true, uniqueness: true
  validates :status, presence: true, inclusion: { in: %w[pending processing paid shipped delivered cancelled] }
  validates :total_amount, presence: true, numericality: { greater_than_or_equal_to: 0 }
  validates :discount_amount, presence: true, numericality: { greater_than_or_equal_to: 0 }
  validates :shipping_fee, presence: true, numericality: { greater_than_or_equal_to: 0 }
  validates :payment_method, presence: true, inclusion: { in: %w[cod stripe paypal razorpay] }
  validates :payment_status, presence: true, inclusion: { in: %w[pending paid failed refunded] }

  before_validation :generate_order_number, on: :create

  private

  def generate_order_number
    loop do
      self.order_number = "ORD-#{SecureRandom.hex(5).upcase}"
      break unless Order.exists?(order_number: order_number)
    end
  end
end
