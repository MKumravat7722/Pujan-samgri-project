FactoryBot.define do
  factory :address do
    association :user
    street_address { "123 Temple Road" }
    city { "Delhi" }
    state { "Delhi" }
    postal_code { "110001" }
    country { "India" }
    address_type { "shipping" }
  end
end
