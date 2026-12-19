import type {
  CategoryPlate,
  CustomizationGroup,
  PaymentOptionItem,
  SavedAddress,
  SwiggyDish,
  SwiggyRestaurant,
} from "./types";

export const SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: "pg-2",
    label: "PG 2",
    line: "Room No. 501, Fifth Floor, Ssm Elite PG...",
  },
  {
    id: "vit-q",
    label: "VIT Hostel",
    line: "Q Block, Men's Hostel, Katpadi, Vellore",
  },
];

export const CATEGORY_PLATES: CategoryPlate[] = [
  {
    id: "meals",
    label: "Meals",
    imageUrl: "",
    isUnder250: true,
    href: "/collection/under-299",
  },
  {
    id: "cake",
    label: "Cake",
    imageUrl:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80",
    href: "/search?q=Cake",
  },
  {
    id: "pizza",
    label: "Pizza",
    imageUrl:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80",
    href: "/search?q=Pizza",
  },
  {
    id: "burger",
    label: "Burger",
    imageUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80",
    href: "/search?q=Burger",
  },
  {
    id: "samosa",
    label: "Samosa",
    imageUrl:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80",
    href: "/search?q=Samosa",
  },
  {
    id: "rolls",
    label: "Rolls",
    imageUrl:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=300&q=80",
    href: "/search?q=Rolls",
  },
];

export const MEALS_CATEGORY_PLATES: CategoryPlate[] = [
  {
    id: "pizzas",
    label: "Pizzas",
    imageUrl:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "rolls",
    label: "Rolls",
    imageUrl:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "sandwich",
    label: "Sandwich",
    imageUrl:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "icecream",
    label: "Ice Cream",
    imageUrl:
      "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "pasta",
    label: "Pasta",
    imageUrl:
      "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=300&q=80",
  },
];

export const EATRIGHT_CATEGORY_PLATES: CategoryPlate[] = [
  { id: "under250", label: "Meals", imageUrl: "", isUnder250: true, href: "/collection/under-299" },
  {
    id: "cake",
    label: "Cake",
    imageUrl:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "cookie",
    label: "Cookie",
    imageUrl:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "patty",
    label: "Patty",
    imageUrl:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "paneer",
    label: "Paneer",
    imageUrl:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=300&q=80",
  },
];

export const THEOBROMA_CUSTOMIZATIONS: CustomizationGroup[] = [
  {
    id: "pick-one",
    title: "Pick any 1 item",
    subtitle: "Select upto 1",
    mode: "single",
    maxSelect: 1,
    options: [
      {
        id: "goodie-bag",
        name: "Goodie Bag Small",
        priceDelta: 25,
        veg: true,
        tag: "Bestseller",
      },
      {
        id: "oats-cookie",
        name: "Oats & Raisins Big Cookie [1 Piece]",
        priceDelta: 85,
        veg: true,
        tag: "Protein Rich",
      },
      {
        id: "choco-cookie",
        name: "Chocolate Chip Big Cookie [1 Piece]",
        priceDelta: 100,
        veg: true,
      },
    ],
  },
  {
    id: "beverages",
    title: "Beverages",
    subtitle: "Select upto 2",
    mode: "multi",
    maxSelect: 2,
    options: [
      {
        id: "peach-tea",
        name: "Peach Iced Tea [300 ml]",
        priceDelta: 104,
        veg: true,
      },
      {
        id: "latte",
        name: "Latte [250ml]",
        priceDelta: 155,
        veg: true,
      },
    ],
  },
];

export const SWIGGY_RESTAURANTS: SwiggyRestaurant[] = [
  {
    id: "theobroma",
    name: "Theobroma",
    rating: 4.3,
    ratingCount: "2.2K+",
    deliveryTime: "15-20 mins",
    boltTime: "10-15 mins",
    locality: "Bellandur",
    distanceKm: 1.7,
    cuisines: ["Bakery", "Cakes & Desserts"],
    costForTwo: "₹400 for two",
    award: "Best in Cakes & Desserts",
    offerHeadline: "ITEMS",
    offerSubline: "AT ₹37",
    isAd: true,
    isOne: true,
    isGourmet: true,
    freeDelivery: true,
    pureVeg: false,
    imageUrl:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80",
    carouselOffers: [
      { id: "o1", title: "10% off upto ₹40", subtitle: "USE TRYNEW | ABOVE ₹199", code: "TRYNEW" },
      { id: "o2", title: "Flat ₹100 off", subtitle: "USE FLAT100 | ABOVE ₹699", code: "FLAT100" },
      { id: "o3", title: "Free Delivery", subtitle: "With Swiggy One on orders above ₹99", code: "ONE" },
    ],
  },
  {
    id: "earthen-spice",
    name: "Earthen Spice",
    rating: 4.6,
    ratingCount: "1.8K+",
    deliveryTime: "20-25 mins",
    locality: "Kadubeesanahalli",
    distanceKm: 1.8,
    cuisines: ["Chinese", "North Indian"],
    costForTwo: "₹450 for two",
    isOne: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "cruffin",
    name: "Cruffin Premium - Cakes and Desserts",
    rating: 4.4,
    ratingCount: "3.1K+",
    deliveryTime: "15-20 mins",
    locality: "Bellandur",
    distanceKm: 1.4,
    cuisines: ["Desserts", "Bakery"],
    costForTwo: "₹350 for two",
    award: "Best in Pure Veg",
    offerHeadline: "70% OFF",
    offerSubline: "UPTO ₹130",
    isAd: true,
    isOne: true,
    pureVeg: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "bakingo",
    name: "Bakingo",
    rating: 4.5,
    ratingCount: "7.7K+",
    deliveryTime: "15-20 mins",
    locality: "Panathur main road",
    distanceKm: 2.4,
    cuisines: ["Bakery", "Desserts"],
    costForTwo: "₹400 for two",
    offerHeadline: "ITEMS",
    offerSubline: "AT ₹59",
    isOne: true,
    pureVeg: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "sansho",
    name: "Sansho by ITC",
    rating: 4.4,
    ratingCount: "920+",
    deliveryTime: "30-40 mins",
    locality: "Bellandur",
    distanceKm: 2.6,
    cuisines: ["Pan-asian"],
    costForTwo: "₹800 for two",
    offerHeadline: "70% OFF",
    offerSubline: "UPTO ₹130",
    isOne: true,
    isGourmet: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "itc-sunfeast",
    name: "ITC Sunfeast Baked Creations",
    rating: 4.4,
    ratingCount: "1.4K+",
    deliveryTime: "20-25 mins",
    locality: "Bellandur",
    distanceKm: 1.9,
    cuisines: ["Bakery"],
    costForTwo: "₹350 for two",
    offerHeadline: "70% OFF",
    offerSubline: "UPTO ₹130",
    isOne: true,
    pureVeg: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "itc-aashirvaad",
    name: "ITC Aashirvaad Soul Creations",
    rating: 4.4,
    ratingCount: "2.1K+",
    deliveryTime: "20-25 mins",
    locality: "Bellandur",
    distanceKm: 1.9,
    cuisines: ["Indian"],
    costForTwo: "₹400 for two",
    offerHeadline: "70% OFF",
    offerSubline: "UPTO ₹130",
    isAd: true,
    isOne: true,
    pureVeg: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "gopizza",
    name: "GOPIZZA",
    rating: 4.1,
    ratingCount: "1.2K+",
    deliveryTime: "20-25 mins",
    locality: "Bellandur",
    distanceKm: 1.6,
    cuisines: ["Pizzas"],
    costForTwo: "₹450 for two",
    offerHeadline: "70% OFF",
    offerSubline: "UPTO ₹140",
    isOne: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "anand-sweets",
    name: "Anand Sweets & Savouries",
    rating: 4.3,
    ratingCount: "6.3K+",
    deliveryTime: "15-20 mins",
    boltTime: "10-15 min",
    locality: "Kadubeesanahalli",
    distanceKm: 1.9,
    cuisines: ["Sweets", "North Indian"],
    costForTwo: "₹300 for two",
    award: "Best in Indian Sweets",
    isOne: true,
    pureVeg: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1605197161470-5c7344f97b74?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "behrouz",
    name: "Behrouz Biryani",
    rating: 4.2,
    ratingCount: "3.5K+",
    deliveryTime: "25-30 mins",
    boltTime: "10-15 min",
    locality: "Kadubeesanahalli",
    distanceKm: 1.9,
    cuisines: ["Biryani", "North Indian"],
    costForTwo: "₹500 for two",
    award: "Best in Mughlai",
    offerHeadline: "65% off upto ₹125",
    isOne: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "faasos",
    name: "Faasos - Wraps, Rolls & Shawarma",
    rating: 4.3,
    ratingCount: "6.1K+",
    deliveryTime: "25-30 mins",
    locality: "Kadubeesanahalli",
    distanceKm: 1.9,
    cuisines: ["Wraps", "Rolls"],
    costForTwo: "₹200 for two",
    award: "Best in Rolls",
    offerHeadline: "70% off upto ₹140",
    isOne: true,
    freeDelivery: true,
    imageUrl:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=80",
  },
];

export const THEOBROMA_DISHES: SwiggyDish[] = [
  {
    id: "dutch-truffle",
    restaurantId: "theobroma",
    restaurantName: "Theobroma",
    name: "Eggless Dutch Truffle Pastry [1 Piece]",
    price: 145,
    veg: true,
    rating: 4.2,
    ratingCount: "75",
    deliveryTime: "15-20 mins",
    badge: "Bestseller",
    category: "Recommended",
    imageUrl:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=500&q=80",
    customizable: THEOBROMA_CUSTOMIZATIONS,
  },
  {
    id: "pineapple-pastry",
    restaurantId: "theobroma",
    restaurantName: "Theobroma",
    name: "Fresh Cream Pineapple Pastry [1 Piece]",
    price: 145,
    veg: false,
    rating: 4.1,
    ratingCount: "49",
    deliveryTime: "10-15 min",
    badge: "10-15min",
    category: "Recommended",
    imageUrl:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=500&q=80",
    customizable: THEOBROMA_CUSTOMIZATIONS,
  },
  {
    id: "choc-brownie",
    restaurantId: "theobroma",
    restaurantName: "Theobroma",
    name: "Chocoholic Walnut Brownie",
    price: 110,
    veg: true,
    rating: 4.6,
    ratingCount: "184",
    deliveryTime: "15-20 mins",
    badge: "Bestseller",
    category: "Recommended",
    imageUrl:
      "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=500&q=80",
    customizable: THEOBROMA_CUSTOMIZATIONS,
  },
  {
    id: "red-velvet",
    restaurantId: "theobroma",
    restaurantName: "Theobroma",
    name: "Red Velvet Pastry [1 Piece]",
    price: 165,
    veg: true,
    rating: 4.5,
    ratingCount: "102",
    deliveryTime: "15-20 mins",
    category: "Recommended",
    imageUrl:
      "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=500&q=80",
  },
];

export const BAKINGO_SEARCH_DISHES: SwiggyDish[] = [
  {
    id: "jar-cake",
    restaurantId: "bakingo",
    restaurantName: "Bakingo",
    name: "Chocolate Jar Cake",
    price: 149,
    veg: true,
    rating: 4.4,
    ratingCount: "120",
    deliveryTime: "15-20 mins",
    category: "Cakes",
    imageUrl:
      "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "marble-cake",
    restaurantId: "bakingo",
    restaurantName: "Bakingo",
    name: "Marble Cake",
    price: 529,
    veg: true,
    rating: 4.6,
    ratingCount: "90",
    deliveryTime: "15-20 mins",
    category: "Cakes",
    imageUrl:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "truffle-cup",
    restaurantId: "bakingo",
    restaurantName: "Bakingo",
    name: "Truffle Cupcake",
    price: 99,
    veg: true,
    rating: 4.3,
    ratingCount: "88",
    deliveryTime: "15-20 mins",
    category: "Cakes",
    imageUrl:
      "https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&w=400&q=80",
  },
];

export const EATRIGHT_DISHES: SwiggyDish[] = [
  {
    id: "egg-roll",
    restaurantId: "faasos",
    restaurantName: "Rolls On Wheels",
    name: "Egg Roll (2 Eggs)",
    price: 109,
    originalPrice: 195,
    veg: false,
    rating: 4.3,
    ratingCount: "89",
    deliveryTime: "25-30 mins",
    protein: "16g protein",
    calories: "369 kcal",
    category: "High Protein",
    imageUrl:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "shawarma-roll",
    restaurantId: "faasos",
    restaurantName: "Absolute Shawarma",
    name: "Arabian Chicken Shawarma Roll",
    price: 169,
    veg: false,
    rating: 3.9,
    ratingCount: "129",
    deliveryTime: "20-25 mins",
    protein: "24g protein",
    calories: "230 kcal",
    category: "High Protein",
    imageUrl:
      "https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "paneer-bowl",
    restaurantId: "earthen-spice",
    restaurantName: "EatFit Kitchen",
    name: "Smoked Paneer Power Bowl",
    price: 219,
    veg: true,
    rating: 4.5,
    ratingCount: "214",
    deliveryTime: "20-25 mins",
    protein: "28g protein",
    calories: "410 kcal",
    category: "High Protein",
    imageUrl:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80",
  },
];

export const UNDER_299_CHAAT: SwiggyDish[] = [
  {
    id: "samosa-bucket",
    restaurantId: "anand-sweets",
    restaurantName: "Samosa Party",
    name: "Samosa Party Bucket - Mini Spicy",
    price: 133,
    originalPrice: 286,
    billTotal: 133,
    veg: true,
    rating: 4.3,
    ratingCount: "1.1K",
    deliveryTime: "20-25 mins",
    badge: "Bestseller",
    category: "Chaat",
    imageUrl:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "mini-aloo-samosa",
    restaurantId: "anand-sweets",
    restaurantName: "India Sweet House",
    name: "Mini Aloo Samosa [4 Pieces]",
    price: 180,
    originalPrice: 218,
    billTotal: 180,
    veg: true,
    rating: 4.1,
    ratingCount: "640",
    deliveryTime: "25-30 mins",
    badge: "Bestseller",
    category: "Chaat",
    imageUrl:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "kebab-8p",
    restaurantId: "behrouz",
    restaurantName: "Kerala Panoor Rest...",
    name: "CHICKEN KEBAB (8p)",
    price: 259,
    originalPrice: 418,
    billTotal: 259,
    veg: false,
    rating: 4.4,
    ratingCount: "412",
    deliveryTime: "10-15 mins",
    category: "Meals",
    imageUrl:
      "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "big-rolls",
    restaurantId: "faasos",
    restaurantName: "Mealful Rolls - Indi...",
    name: "2 Big 9\" Rolls @ 109 each",
    price: 276,
    originalPrice: 511,
    billTotal: 276,
    veg: true,
    rating: 4.6,
    ratingCount: "980",
    deliveryTime: "20-30 mins",
    badge: "Bestseller",
    category: "Meals",
    imageUrl:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=500&q=80",
  },
];

export const UNDER_299_GRID: SwiggyDish[] = [
  {
    id: "bk-chicken",
    restaurantId: "gopizza",
    restaurantName: "Burger King",
    name: "Crispy Chicken Burger Peri Peri Me...",
    price: 194,
    originalPrice: 422,
    billTotal: 194,
    veg: false,
    rating: 3.9,
    ratingCount: "2.3K",
    deliveryTime: "15-20 mins",
    badge: "Bestseller",
    category: "Meals",
    imageUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "bk-veg",
    restaurantId: "gopizza",
    restaurantName: "Burger King",
    name: "Crispy Veg Burger Peri Peri Meal (R)",
    price: 182,
    originalPrice: 395,
    billTotal: 182,
    veg: true,
    rating: 3.9,
    ratingCount: "1.9K",
    deliveryTime: "15-20 mins",
    badge: "Bestseller",
    category: "Meals",
    imageUrl:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "peri-pizza",
    restaurantId: "gopizza",
    restaurantName: "GOPIZZA",
    name: "Paneer Tikka Personal Pizza + Coke",
    price: 229,
    originalPrice: 360,
    billTotal: 229,
    veg: true,
    rating: 4.1,
    ratingCount: "540",
    deliveryTime: "20-25 mins",
    category: "Pizzas",
    imageUrl:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "biryani-combo",
    restaurantId: "behrouz",
    restaurantName: "Behrouz Biryani",
    name: "Lazeez Bhuna Murgh Mini Biryani",
    price: 249,
    originalPrice: 399,
    billTotal: 249,
    veg: false,
    rating: 4.2,
    ratingCount: "1.7K",
    deliveryTime: "25-30 mins",
    badge: "Bestseller",
    category: "Meals",
    imageUrl:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80",
  },
];

export const OFFER_TICKETS = [
  { id: "t1", top: "Get", big: "₹1000", sub: "OFF", bg: "#FFF5D6", ink: "#1F2937" },
  { id: "t2", top: "Get", big: "70%", sub: "OFF", bg: "#EDE9FE", ink: "#312E81" },
  { id: "t3", top: "Enjoy", big: "Buy 1", sub: "Get 1", bg: "#DBEAFE", ink: "#1E3A8A" },
  { id: "t4", top: "Dishes", big: "From", sub: "₹49", bg: "#FCE7F3", ink: "#831843" },
  { id: "t5", top: "Flat", big: "₹200", sub: "OFF", bg: "#DCFCE7", ink: "#14532D" },
];

export const DIET_CARDS = [
  {
    id: "high-protein",
    label: "HIGH PROTEIN",
    sub: "30+ GRAMS",
    accent: "#C2410C",
    imageUrl:
      "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "low-cal",
    label: "LOW CAL",
    sub: "UNDER 400KCAL",
    accent: "#EA580C",
    imageUrl:
      "https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "high-fibre",
    label: "HIGH FIBRE",
    sub: "6+ GRAMS",
    badge: "NEW",
    accent: "#3730A3",
    imageUrl:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "no-sugar",
    label: "NO ADDED SUGAR",
    sub: "CLEAN SIP",
    accent: "#1F2937",
    imageUrl:
      "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=300&q=80",
  },
];

export const UPI_APPS: PaymentOptionItem[] = [
  {
    id: "swiggy-upi",
    title: "Unlock Swiggy UPI",
    subtitle: "Activate fastest UPI in 10 seconds",
    badge: "NEW",
    accent: "#FF5200",
    initials: "UPI",
  },
  { id: "navi", title: "Navi", accent: "#2E1065", initials: "n" },
  { id: "amazon-upi", title: "Amazon Pay UPI", accent: "#1F2937", initials: "pay" },
  { id: "kotak", title: "Kotak 811 UPI", accent: "#E11D48", initials: "811" },
];

export const MORE_PAYMENTS: PaymentOptionItem[] = [
  { id: "pay-later", title: "Pay Later" },
  {
    id: "pluxee",
    title: "Pluxee",
    subtitle: "Pluxee card valid only on Food & Instamart",
  },
  { id: "wallets", title: "Wallets", subtitle: "PhonePe, Amazon Pay & more" },
  { id: "netbanking", title: "Netbanking", subtitle: "Select from a list of banks" },
  { id: "cod", title: "Pay on Delivery", subtitle: "Pay in cash or pay online." },
  { id: "cred", title: "CRED pay" },
];

import { RESTAURANTS as SIFARISH_RESTAURANTS } from "@/lib/data";

export function getSwiggyRestaurant(id: string): SwiggyRestaurant {
  const existing = SWIGGY_RESTAURANTS.find((r) => r.id === id);
  if (existing) return existing;

  const sifarish = SIFARISH_RESTAURANTS.find((r) => r.id === id);
  if (sifarish) {
    return {
      id: sifarish.id,
      name: sifarish.name,
      imageUrl: sifarish.imageUrl,
      rating: sifarish.avgRating,
      ratingCount: "1.2K+",
      deliveryTime: `${Math.max(15, Math.round(14 + sifarish.distanceKm * 6))}-${Math.max(25, Math.round(22 + sifarish.distanceKm * 7))} mins`,
      cuisines: sifarish.cuisine,
      costForTwo: sifarish.costForTwo,
      locality: `${sifarish.locality} · ${sifarish.distanceKm.toFixed(1)} km`,
      distanceKm: sifarish.distanceKm,
      offerHeadline: "40% off upto ₹80",
      offerSubline: "USE TRYNEW | ABOVE ₹179",
      freeDelivery: true,
      award: "Sifarish Student Pick",
      carouselOffers: [
        {
          id: `${sifarish.id}-del-1`,
          title: "40% off upto ₹80",
          subtitle: "USE TRYNEW | ABOVE ₹179",
          code: "TRYNEW",
        },
        {
          id: `${sifarish.id}-del-2`,
          title: "Flat ₹125 off",
          subtitle: "USE FLAVORFUL | ABOVE ₹399",
          code: "FLAVORFUL",
        },
        {
          id: `${sifarish.id}-del-3`,
          title: "20% off for students",
          subtitle: "USE VITBITE | ABOVE ₹249",
          code: "VITBITE",
        },
      ],
    };
  }

  return SWIGGY_RESTAURANTS[0];
}

export function getAllMockDishes(): SwiggyDish[] {
  return [
    ...THEOBROMA_DISHES,
    ...BAKINGO_SEARCH_DISHES,
    ...EATRIGHT_DISHES,
    ...UNDER_299_CHAAT,
    ...UNDER_299_GRID,
  ];
}
