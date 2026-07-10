class BlogPost < ApplicationRecord
  validates :title, presence: true
  validates :slug, presence: true, uniqueness: true
  validates :content, presence: true

  before_validation :generate_slug, on: :create

  scope :published, -> { where("published_at <= ?", Time.current) }
  scope :latest, -> { order(published_at: :desc) }

  private

  def generate_slug
    self.slug = title.parameterize if title.present? && slug.blank?
  end
end
