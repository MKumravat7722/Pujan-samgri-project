class Product < ApplicationRecord
  belongs_to :category
  has_many :reviews, dependent: :destroy
  has_many :order_items, dependent: :destroy
  has_many :cart_items, dependent: :destroy
  has_many :wishlist_items, dependent: :destroy

  # Active Storage attachment for product images
  has_many_attached :images

  validates :name, presence: true
  validates :slug, presence: true, uniqueness: true
  validates :price, presence: true, numericality: { greater_than: 0 }
  validates :inventory_quantity, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :status, presence: true, inclusion: { in: %w[active draft out_of_stock] }

  before_validation :generate_slug, on: :create
  before_save :adjust_status_based_on_inventory

  scope :active, -> { where(status: "active") }
  scope :visible_to_customers, -> { where(status: %w[active out_of_stock]) }
  scope :featured, -> { visible_to_customers.where(featured: true) }
  scope :best_selling, -> { visible_to_customers.where(best_selling: true) }
  scope :new_arrivals, -> { visible_to_customers.where(new_arrival: true) }

  # Fetch image URLs
  def image_urls
    return [] unless images.attached?
    images.map do |attachment|
      blob = attachment.blob

      # Prefer the service URL provided by the blob (works with Cloudinary/S3)
      if blob.respond_to?(:service_url)
        blob.service_url
      else
        # Fallback: try to generate full URL; if host is missing, fall back to a relative path
        begin
          Rails.application.routes.url_helpers.rails_blob_url(blob, only_path: false)
        rescue ArgumentError
          Rails.application.routes.url_helpers.rails_blob_path(blob, only_path: true)
        end
      end
    end.compact
  end

  private

  def generate_slug
    self.slug = name.parameterize if name.present? && slug.blank?
  end

  def adjust_status_based_on_inventory
    if inventory_quantity == 0 && status == "active"
      self.status = "out_of_stock"
    elsif inventory_quantity > 0 && status == "out_of_stock"
      self.status = "active"
    end
  end
end
