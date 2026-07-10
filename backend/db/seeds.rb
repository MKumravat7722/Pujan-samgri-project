# Clear existing data
puts "Clearing existing data..."
Review.destroy_all
OrderItem.destroy_all
Order.destroy_all
CartItem.destroy_all
WishlistItem.destroy_all
Address.destroy_all
Product.destroy_all
Category.destroy_all
Coupon.destroy_all
BlogPost.destroy_all
User.destroy_all

# Users
puts "Creating users..."
admin = User.create!(
  name: "Admin User",
  email: "admin@example.com",
  password: "password123",
  role: "admin",
  phone_number: "9876543210"
)

customer = User.create!(
  name: "Mohit Sharma",
  email: "customer@example.com",
  password: "password123",
  role: "customer",
  phone_number: "9876543211"
)

# Customer Address
puts "Creating addresses..."
Address.create!(
  user: customer,
  street_address: "123, Temple Road, Sector 4",
  city: "New Delhi",
  state: "Delhi",
  postal_code: "110001",
  country: "India",
  address_type: "shipping",
  is_default: true
)

Address.create!(
  user: customer,
  street_address: "Flat 402, Shiv Shakti Apartments",
  city: "Noida",
  state: "Uttar Pradesh",
  postal_code: "201301",
  country: "India",
  address_type: "billing",
  is_default: false
)

# Coupons
puts "Creating coupons..."
Coupon.create!(
  code: "WELCOME10",
  discount_type: "percentage",
  discount_value: 10.0,
  active: true,
  start_date: 1.day.ago,
  end_date: 1.year.from_now,
  usage_limit: 100
)

Coupon.create!(
  code: "FESTIVE20",
  discount_type: "percentage",
  discount_value: 20.0,
  active: true,
  start_date: 1.day.ago,
  end_date: 1.year.from_now,
  usage_limit: 50
)

Coupon.create!(
  code: "FLAT100",
  discount_type: "flat",
  discount_value: 100.0,
  active: true,
  start_date: 1.day.ago,
  end_date: 1.year.from_now,
  usage_limit: 200
)

# Categories & Subcategories
puts "Creating categories..."
pooja_category = Category.create!(name: "Pooja Samagri", description: "All essential items for Pooja, Hawan, and Festivals")
grocery_category = Category.create!(name: "Groceries & Staple", description: "Daily kitchen essentials, pulses, flour, oils, and spices")
sweets_category = Category.create!(name: "Sweets & Dry Fruits", description: "Premium dry fruits and traditional festival sweets")

# Pooja Subcategories
hawan_sub = Category.create!(name: "Hawan Essentials", description: "Hawan Samagri, wood, cups, and ghee", parent_category: pooja_category)
daily_pooja_sub = Category.create!(name: "Daily Pooja Items", description: "Agarbatti, Dhoop, Diya, and Camphor", parent_category: pooja_category)
decor_sub = Category.create!(name: "Deity Decor & Idols", description: "Idols, clothes, and decorative items", parent_category: pooja_category)

# Grocery Subcategories
flour_sub = Category.create!(name: "Flours & Grains", description: "Atta, Rice, and Besan", parent_category: grocery_category)
pulses_sub = Category.create!(name: "Dals & Pulses", description: "Arhar Dal, Moong Dal, Rajma, and Chana", parent_category: grocery_category)
ghee_sub = Category.create!(name: "Oils & Ghee", description: "Mustard oil, Cow Ghee, Sunflower oil", parent_category: grocery_category)
spices_sub = Category.create!(name: "Spices & Masalas", description: "Turmeric, Chilli, Coriander powder, and Garam Masala", parent_category: grocery_category)

# Products
puts "Creating products..."
# Pooja products
p1 = Product.create!(
  name: "Premium Hawan Samagri Mix (500g)",
  description: "A rich collection of herbs, roots, and dry leaves for hawan. Crafted with natural ingredients to purify the environment and bring positive energy.",
  price: 150.00,
  compare_at_price: 180.00,
  sku: "POJ-HWN-500",
  inventory_quantity: 50,
  status: "active",
  featured: true,
  best_selling: true,
  new_arrival: false,
  category: hawan_sub
)

p2 = Product.create!(
  name: "Pure Cow Ghee for Diya (200ml)",
  description: "Pure Cow Ghee, ideal for daily pooja diyas and Hawan purposes. Burns steadily with minimum smoke, creating a peaceful atmosphere.",
  price: 120.00,
  compare_at_price: 140.00,
  sku: "POJ-GHE-200",
  inventory_quantity: 100,
  status: "active",
  featured: false,
  best_selling: true,
  new_arrival: false,
  category: hawan_sub
)

p3 = Product.create!(
  name: "Sandalwood Agarbatti (Incense Sticks - 100 pcs)",
  description: "Naturally scented Sandalwood (Chandan) incense sticks. Lingering, soothing fragrance that creates a meditative state of mind.",
  price: 85.00,
  compare_at_price: 99.00,
  sku: "POJ-AGB-SAN",
  inventory_quantity: 150,
  status: "active",
  featured: true,
  best_selling: false,
  new_arrival: true,
  category: daily_pooja_sub
)

p4 = Product.create!(
  name: "Brass Diya (Medium)",
  description: "Elegant brass diya for home temple. Easy to clean, durable, and holds enough oil/ghee for long-duration lighting.",
  price: 250.00,
  compare_at_price: 299.00,
  sku: "POJ-DYA-BRS",
  inventory_quantity: 30,
  status: "active",
  featured: false,
  best_selling: false,
  new_arrival: true,
  category: daily_pooja_sub
)

p5 = Product.create!(
  name: "Pure Bhimseni Camphor (100g)",
  description: "Original pure Bhimseni Kapoor. Free from chemicals, burns completely without leaving residue, releasing a fresh, calming aroma.",
  price: 180.00,
  compare_at_price: 210.00,
  sku: "POJ-CMP-BHM",
  inventory_quantity: 80,
  status: "active",
  featured: true,
  best_selling: true,
  new_arrival: false,
  category: daily_pooja_sub
)

p6 = Product.create!(
  name: "Brass Ganesha Idol (Handcrafted)",
  description: "Beautifully handcrafted brass Ganesha idol for worship or home decor. Bring prosperity, success, and good luck into your house.",
  price: 999.00,
  compare_at_price: 1200.00,
  sku: "POJ-IDL-GAN",
  inventory_quantity: 12,
  status: "active",
  featured: true,
  best_selling: false,
  new_arrival: true,
  category: decor_sub
)

# Grocery products
p7 = Product.create!(
  name: "Premium Basmati Rice (5kg)",
  description: "Long-grain, aromatic basmati rice. Aged for 12 months, perfect for biryani, pulao, and daily meals.",
  price: 650.00,
  compare_at_price: 750.00,
  sku: "GRC-RIC-BAS",
  inventory_quantity: 40,
  status: "active",
  featured: true,
  best_selling: true,
  new_arrival: false,
  category: flour_sub
)

p8 = Product.create!(
  name: "Organic Whole Wheat Sharbati Atta (5kg)",
  description: "100% organic whole wheat flour made from MP Sharbati grains. Makes soft, delicious, and nutritious rotis.",
  price: 290.00,
  compare_at_price: 330.00,
  sku: "GRC-FLR-ATT",
  inventory_quantity: 60,
  status: "active",
  featured: false,
  best_selling: true,
  new_arrival: false,
  category: flour_sub
)

p9 = Product.create!(
  name: "Unpolished Toor Dal (Arhar) - 1kg",
  description: "Unpolished and naturally sourced Toor Dal. High in protein, cooked easily, with traditional authentic flavor intact.",
  price: 175.00,
  compare_at_price: 195.00,
  sku: "GRC-DAL-TOR",
  inventory_quantity: 120,
  status: "active",
  featured: false,
  best_selling: true,
  new_arrival: false,
  category: pulses_sub
)

p10 = Product.create!(
  name: "Cold Pressed Mustard Oil (1L)",
  description: "Kachi Ghani pure mustard oil. Extracted from finest mustard seeds, rich in omega-3 and ideal for traditional Indian cooking.",
  price: 195.00,
  compare_at_price: 220.00,
  sku: "GRC-OIL-MST",
  inventory_quantity: 90,
  status: "active",
  featured: true,
  best_selling: true,
  new_arrival: false,
  category: ghee_sub
)

p11 = Product.create!(
  name: "Organic Turmeric Powder (200g)",
  description: "Pure turmeric powder with high curcumin content. Free from artificial colors or adulteration. Adds authentic color and health benefits.",
  price: 60.00,
  compare_at_price: 75.00,
  sku: "GRC-SPC-HAL",
  inventory_quantity: 110,
  status: "active",
  featured: false,
  best_selling: false,
  new_arrival: true,
  category: spices_sub
)

# Dry fruits
p12 = Product.create!(
  name: "Premium California Almonds (500g)",
  description: "Jumbo-sized, crunchy California almonds. Packed with nutrients, proteins, and vitamins. Ideal daily health snack.",
  price: 490.00,
  compare_at_price: 580.00,
  sku: "SWE-DRY-ALM",
  inventory_quantity: 75,
  status: "active",
  featured: true,
  best_selling: true,
  new_arrival: false,
  category: sweets_category
)

p13 = Product.create!(
  name: "Kaju Katli Sweets (Box of 400g)",
  description: "Classic Indian sweet made from premium cashews and sugar, decorated with silver vark. Delicious melt-in-mouth texture, perfect for festivals.",
  price: 380.00,
  compare_at_price: 450.00,
  sku: "SWE-SWT-KAJ",
  inventory_quantity: 25,
  status: "active",
  featured: true,
  best_selling: false,
  new_arrival: true,
  category: sweets_category
)

# Reviews
puts "Creating reviews..."
Review.create!(user: customer, product: p1, rating: 5, title: "Excellent Quality", comment: "The herbs in the hawan samagri are extremely fragrant. Will buy again.")
Review.create!(user: customer, product: p3, rating: 4, title: "Calming smell", comment: "The sandalwood smell is very authentic and long lasting.")
Review.create!(user: customer, product: p5, rating: 5, title: "100% Pure", comment: "Burns without leaving any residue, smells pure. Highly recommended.")
Review.create!(user: customer, product: p7, rating: 5, title: "Super Aromatic", comment: "Perfect long grain rice for biryani. Fragrance spreads across the house.")

# Blog Posts
puts "Creating blog posts..."
BlogPost.create!(
  title: "Essential Pooja Samagri Checklist for Festivals",
  slug: "essential-pooja-samagri-checklist",
  content: "Festivals are a time of joy, devotion, and family get-togethers in India. To ensure your worship is peaceful and complete, it is crucial to prepare in advance. Here is a checklist of essential Pooja items you should have:\n\n1. Deity Idols or Photos: The central focus of your worship.\n2. Diya and Ghee/Oil: Signifying the removal of darkness.\n3. Agarbatti and Dhoop: Incense sticks to purify the air.\n4. Roli and Kumkum: For putting tilak on deity forehead and family members.\n5. Camphor (Kapoor): For performing the concluding Aarti.\n6. Fruits, Sweets (Prasad), and Coconuts: Offered as a symbol of gratitude.\n\nPreparing these items beforehand avoids last-minute panic, allowing you to fully submerge in the spiritual vibes of the festival.",
  author: "Pandit Rajesh Shastri",
  published_at: 2.days.ago
)

BlogPost.create!(
  title: "Why Bhimseni Camphor is Preferred Over Regular Camphor",
  slug: "why-bhimseni-camphor-is-preferred",
  content: "If you have ever noticed black smoke and residue left behind after burning camphor during aarti, you are likely using synthetic, chemical-laden camphor. Bhimseni Camphor, also known as Barus Camphor, is a completely natural variety derived from the Pine tree. Here is why it is preferred:\n\n1. 100% Natural: Unlike synthetic camphor made from turpentine oil, Bhimseni is safe to breathe.\n2. Residue Free: It burns completely, leaving zero ash or black spots.\n3. Health Benefits: The aroma of natural camphor acts as a decongestant, relaxes the mind, and repels mosquitoes.\n\nChoose wisely for your temple and family health. Switch to pure Bhimseni Camphor today.",
  author: "Dr. Ananya Sharma (Ayurvedic Expert)",
  published_at: 1.day.ago
)

puts "Seed data created successfully!"
