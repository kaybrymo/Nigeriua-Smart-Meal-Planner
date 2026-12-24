export type Meal = {
  id: string; name: string; category: string; description: string; mealPeriods: string; associatedCuisines: string;
  defaultSoup: string | null; defaultSwallow: string | null; defaultProtein: string | null; ingredients: string; isActive: boolean;
};
export type Soup = { id: string; name: string; regionCuisine: string; description: string; ingredients: string; isActive: boolean };
export type Swallow = { id: string; name: string; baseIngredient: string; compatibleSoups: string; isActive: boolean };
export type Protein = { id: string; name: string; category: string; isActive: boolean };
export type PepperSoup = { id: string; name: string; proteinBase: string; suitablePairings: string; isActive: boolean };
export type Drink = { id: string; name: string; type: string; ingredients: string; isTraditional: boolean; regionCuisine: string; isActive: boolean };
export type Catalog = { meals: Meal[]; soups: Soup[]; swallows: Swallow[]; proteins: Protein[]; pepperSoups: PepperSoup[]; drinks: Drink[] };

export type Household = {
  id: string; userId: string; name: string; adultCount: number; childrenCount: number;
  primaryCuisine: string; secondaryCuisine: string; state: string; city: string; phone: string;
};
export type Preference = { id: string; category: string; itemName: string; level: string };
export type Exclusion = { id: string; itemName: string; reason: string; isTemporaryUnavailable: boolean; createdAt: string };
export type WeeklyPlan = { id: string; title: string; startDate: string; isActive: boolean; createdAt: string };
export type MealSlot = {
  id: string; planId: string; dayOfWeek: number; mealPeriod: string; mealName: string;
  proteinName: string | null; soupName: string | null; swallowName: string | null; drinkName: string | null;
  isLocked: boolean; isCompleted: boolean;
};
export type HistoryItem = {
  id: string; date: string; dayName: string; mealPeriod: string; mealName: string;
  proteinName: string | null; soupName: string | null; swallowName: string | null; drinkName: string | null; createdAt: string;
};
export type ShoppingItem = {
  id: string; planId: string; category: string; itemName: string; quantity: string; isPurchased: boolean; isCustom: boolean; price: number;
};
export type PantryItem = { id: string; name: string; category: string; quantity: string; isAvailable: boolean; createdAt: string;
  /** Set by the admin's test kitchen, so its undo knows what to put back: an item it added, or one it marked in stock again. */
  testStock?: "ADDED" | "RESTOCKED" | null;
};

export type Vendor = {
  id: string; userId: string | null; businessName: string; contactName: string; phone: string; email: string; address: string;
  marketHub: string; city: string; state: string; pickupAvailable: boolean; dispatchAvailable: boolean; description: string;
  specialties: string; isVerified: boolean; status: string; isDemo: boolean; createdAt: string;
};
export type InventoryItem = {
  id: string; vendorId: string; productName: string; category: string; unit: string; price: number; stockQuantity: number;
  minimumOrderQuantity: number; available: boolean; description: string; isDemo: boolean;
};
/** A delivery rider a vendor keeps on file and assigns to dispatch orders. */
export type Rider = {
  id: string; vendorId: string; name: string; phone: string; vehicle: string; plateNumber: string; available: boolean; isDemo: boolean;
  /** False for the shared demo riders when a tester opens a demo vendor. */
  editable: boolean; deliveries: number; onDelivery: number;
};
export const RIDER_VEHICLES = ["Motorcycle", "Tricycle (Keke)", "Bicycle", "Car", "Van", "On foot"] as const;
export type OrderItem = {
  id: string; requestId: string; productName: string; category: string; quantityRequested: string;
  unitPriceAtRequest: number; totalPrice: number; isAvailableAtVendor: boolean;
};
export type Order = {
  id: string; userId: string; householdName: string; vendorId: string; vendorBusinessName: string; totalEstimatedAmount: number;
  fulfillmentType: string; deliveryAddress: string; customerPhone: string; notes: string; status: string; rejectionReason: string | null;
  vendorPhone: string; pickupLocation: string; dispatchName: string; dispatchPhone: string; dispatchReference: string;
  finalTotal: number; isDemo: boolean; createdAt: string; updatedAt: string; acceptedAt: string | null; readyAt: string | null;
  completedAt: string | null; items: OrderItem[];
  /** The vendor's own rider assigned to the order, when one was picked from the rider list. */
  riderId: string | null;
};
export type Notification = {
  id: string; type: string; title: string; message: string; relatedOrderId: string | null; vendorName: string | null;
  vendorPhone: string | null; pickupLocation: string | null; dispatchName: string | null; dispatchPhone: string | null;
  dispatchReference: string | null; orderStatus: string | null; isRead: boolean; createdAt: string;
};
export type FoundDish = { id: string; name: string; otherNames: string; source: string; sourceUrl: string; status: "PENDING" | "REJECTED"; foundAt: string };
export type SessionUser = { id: string; email: string; name: string; role: "user" | "admin"; onboarded: boolean };

export type VendorMatch = {
  vendor: Vendor;
  matchedItems: { shoppingItem: ShoppingItem; inventoryItem: InventoryItem; calculatedPrice: number }[];
  missingItems: ShoppingItem[];
  totalEstimatedPrice: number; matchPercentage: number; isCompleteMatch: boolean; distanceKm: number;
  isLowestCompletePrice: boolean; isLowestPartialPrice: boolean;
};

export type AppState = {
  /** When the server built this state. The phone compares it with its own saved copy to keep whichever is newer. */
  serverTime: string;
  /** Switches set by the administrator. `market` covers vendors, riders and orders. */
  features: { market: boolean };
  /** "Time to cook" alerts. pushKey is null when the site has no Web Push keys, so alerts only show while the app is open. */
  cookAlerts: { enabled: boolean; times: Record<"BREAKFAST" | "LUNCH" | "DINNER", string | null>; timeZone: string; pushKey: string | null; devices: number };
  user: SessionUser;
  /** AI chef availability: the user's own Gemini key and the shared one set by the site owner. */
  ai: { ownKey: boolean; sharedKey: boolean };
  household: Household | null;
  preferences: Preference[];
  exclusions: Exclusion[];
  plan: WeeklyPlan | null;
  slots: MealSlot[];
  shopping: ShoppingItem[];
  pantry: PantryItem[];
  history: HistoryItem[];
  notifications: Notification[];
  orders: Order[];
  vendor: Vendor | null;
  inventory: InventoryItem[];
  riders: Rider[];
  vendorOrders: Order[];
  /** Admin only. */
  admin: null | {
    vendors: Vendor[];
    stats: { users: number; households: number; plans: number; orders: number; vendors: number };
    users: { id: string; email: string; name: string; role: string; createdAt: string }[];
    /** Dishes found online that are waiting for a decision, or were turned down. */
    found: FoundDish[];
  };
};

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const PERIODS = ["BREAKFAST", "LUNCH", "DINNER"] as const;
export const PREF_LEVELS = ["FAVOURITE", "PREFERRED", "SOMETIMES", "AVOID", "NEVER"] as const;
export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo",
  "Ekiti", "Enugu", "FCT Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];
