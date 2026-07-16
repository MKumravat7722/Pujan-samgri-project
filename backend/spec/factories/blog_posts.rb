FactoryBot.define do
  factory :blog_post do
    sequence(:title) { |n| "Blog Post #{n}" }
    sequence(:slug) { |n| "blog-post-#{n}" }
    content { "This is test blog content." }
    published_at { 1.day.ago }
  end
end
