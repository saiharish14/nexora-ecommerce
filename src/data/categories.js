export const categories = [
  {
    id: 'electronics',
    name: 'Electronics',
    slug: 'electronics',
    tagline: 'Smartphones, Laptops, Audio & Cameras',
    image:
      'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp',
    subcategories: [
      'Smartphones',
      'Laptops',
      'Tablets',
      'Headphones',
      'Smartwatches',
      'Cameras',
      'Mobile Accessories'
    ],
    apiCategories: ['smartphones', 'laptops', 'tablets', 'mobile-accessories']
  },
  {
    id: 'fashion',
    name: 'Fashion',
    slug: 'fashion',
    tagline: 'Tailored Menswear, Dresses & Casuals',
    image: 'https://cdn.dummyjson.com/product-images/tops/blue-frock/thumbnail.webp',
    subcategories: ["Men's Clothing", "Women's Clothing", 'Casual Wear', 'Formal Wear'],
    apiCategories: ['mens-shirts', 'womens-dresses', 'tops']
  },
  {
    id: 'footwear',
    name: 'Footwear',
    slug: 'footwear',
    tagline: 'Sneakers, Heels & Everyday Pairs',
    image:
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/thumbnail.webp',
    subcategories: ['Sneakers', 'Formal Shoes', 'Casual Shoes'],
    apiCategories: ['mens-shoes', 'womens-shoes']
  },
  {
    id: 'home-living',
    name: 'Home & Living',
    slug: 'home-living',
    tagline: 'Modern Furniture, Decor & Kitchen',
    image:
      'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/thumbnail.webp',
    subcategories: ['Furniture', 'Home Decor', 'Kitchen Essentials'],
    apiCategories: ['furniture', 'home-decoration', 'kitchen-accessories']
  },
  {
    id: 'beauty-personal-care',
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    tagline: 'Skincare, Cosmetics & Fragrances',
    image:
      'https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp',
    subcategories: ['Skincare', 'Makeup', 'Fragrances'],
    apiCategories: ['beauty', 'skin-care', 'fragrances']
  },
  {
    id: 'sports-fitness',
    name: 'Sports & Fitness',
    slug: 'sports-fitness',
    tagline: 'Gym Gear, Yoga & Outdoor Sports',
    image: '/images/custom/adjustable-dumbbells.jpg',
    subcategories: ['Gym Equipment', 'Yoga Accessories', 'Outdoor Equipment', 'Sports Accessories'],
    apiCategories: ['sports-accessories']
  },
  {
    id: 'accessories',
    name: 'Accessories',
    slug: 'accessories',
    tagline: 'Watches, Designer Bags & Eyewear',
    image:
      'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/thumbnail.webp',
    subcategories: ['Watches', 'Bags', 'Sunglasses', 'Jewelry'],
    apiCategories: [
      'mens-watches',
      'womens-watches',
      'womens-bags',
      'sunglasses',
      'womens-jewellery'
    ]
  },
  {
    id: 'home-appliances',
    name: 'Home Appliances',
    slug: 'home-appliances',
    tagline: 'Smart Kitchen, Cleaning & Air Care',
    image: '/images/custom/espresso-machine.jpg',
    subcategories: [
      'Kitchen Appliances',
      'Cleaning Appliances',
      'Air Coolers',
      'Household Electronics'
    ],
    apiCategories: []
  }
];

export const featuredBrands = [
  { name: 'Apple', tagline: 'Flagship Computing' },
  { name: 'Nike', tagline: 'Performance Footwear' },
  { name: 'Rolex', tagline: 'Precision Horology' },
  { name: 'Calvin Klein', tagline: 'Signature Scents' },
  { name: 'SonicCraft', tagline: 'Studio Audio' },
  { name: 'Nexora Home', tagline: 'Smart Appliances' }
];
