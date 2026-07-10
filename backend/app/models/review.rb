class Review < ApplicationRecord
  belongs_to :user
  belongs_to :product

  validates :rating, presence: true, inclusion: { in: 1..5 }
  validates :product_id, uniqueness: { scope: :user_id, message: "has already been reviewed by you" }

  after_save :update_product_rating
  after_destroy :update_product_rating

  private

  def update_product_rating
    reviews = product.reviews
    count = reviews.count
    avg = count > 0 ? reviews.average(:rating).to_f.round(2) : 0.0

    product.update_columns(average_rating: avg, reviews_count: count)
  end
end
