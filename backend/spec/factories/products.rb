FactoryBot.define do
  factory :product do
    sequence(:name) { |n| "Product #{n}" }
    sequence(:slug) { |n| "product-#{n}" }
    price { 100.0 }
    inventory_quantity { 10 }
    association :category
    sequence(:sku) { |n| "SKU-#{n}" }
    status { "active" }
  end
end
