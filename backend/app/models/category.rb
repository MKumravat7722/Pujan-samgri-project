class Category < ApplicationRecord
  belongs_to :parent_category, class_name: "Category", foreign_key: "parent_id", optional: true
  has_many :subcategories, class_name: "Category", foreign_key: "parent_id", dependent: :destroy
  has_many :products, dependent: :destroy

  validates :name, presence: true
  validates :slug, presence: true, uniqueness: true

  before_validation :generate_slug, on: :create

  private

  def generate_slug
    self.slug = name.parameterize if name.present? && slug.blank?
  end
end
