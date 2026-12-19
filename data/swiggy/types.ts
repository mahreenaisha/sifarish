export type FoodSubTabId =
  | "all"
  | "gourmet"
  | "offers"
  | "sifarish"
  | "party"
  | "bolt"
  | "eatright"
  | "under299";

export type VerticalTabId = "food" | "instamart" | "dineout" | "scenes";

export interface SwiggyOfferBanner {
  id: string;
  title: string;
  subtitle: string;
  code: string;
}

export interface CustomizationOption {
  id: string;
  name: string;
  priceDelta: number;
  veg: boolean;
  tag?: "Bestseller" | "Protein Rich";
}

export interface CustomizationGroup {
  id: string;
  title: string;
  subtitle: string;
  mode: "single" | "multi";
  maxSelect: number;
  options: CustomizationOption[];
}

export interface SwiggyDish {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  price: number;
  originalPrice?: number;
  billTotal?: number;
  veg: boolean;
  rating: number;
  ratingCount: string;
  deliveryTime: string;
  badge?: "Bestseller" | "10-15min";
  protein?: string;
  calories?: string;
  imageUrl: string;
  category: string;
  customizable?: CustomizationGroup[];
}

export interface SwiggyRestaurant {
  id: string;
  name: string;
  rating: number;
  ratingCount: string;
  deliveryTime: string;
  boltTime?: string;
  locality: string;
  distanceKm: number;
  cuisines: string[];
  costForTwo: string;
  award?: string;
  offerHeadline?: string;
  offerSubline?: string;
  isAd?: boolean;
  isOne?: boolean;
  isGourmet?: boolean;
  freeDelivery?: boolean;
  pureVeg?: boolean;
  imageUrl: string;
  carouselOffers?: SwiggyOfferBanner[];
}

export interface SavedAddress {
  id: string;
  label: string;
  line: string;
}

export interface PaymentOptionItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  accent?: string;
  initials?: string;
}

export interface CategoryPlate {
  id: string;
  label: string;
  imageUrl: string;
  href?: string;
  isUnder250?: boolean;
}
