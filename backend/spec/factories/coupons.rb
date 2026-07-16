FactoryBot.define do
  factory :coupon do
    sequence(:code) { |n| "COUPON#{n}" }
    discount_type { "percentage" }
    discount_value { 20.0 }
    active { true }
    start_date { 1.day.ago }
    end_date { 1.year.from_now }
    usage_limit { 100 }
  end
end
