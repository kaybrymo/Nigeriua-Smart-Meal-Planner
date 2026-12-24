// Database schema for Neon Postgres. Idempotent: safe to run on every cold start.
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  email text NOT NULL,
  name text NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'user',
  onboarded boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users (lower(email));

CREATE TABLE IF NOT EXISTS login_attempts (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  succeeded boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_attempts_email_idx ON login_attempts (lower(email), created_at);

CREATE TABLE IF NOT EXISTS households (
  id text PRIMARY KEY,
  user_id text NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  adult_count int NOT NULL DEFAULT 2,
  children_count int NOT NULL DEFAULT 2,
  primary_cuisine text NOT NULL DEFAULT 'Yoruba',
  secondary_cuisine text NOT NULL DEFAULT 'Popular across Nigeria',
  state text NOT NULL DEFAULT 'Lagos',
  city text NOT NULL DEFAULT 'Lagos',
  phone text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS meals (
  id text PRIMARY KEY, name text NOT NULL UNIQUE, category text NOT NULL, description text NOT NULL DEFAULT '',
  meal_periods text NOT NULL DEFAULT 'LUNCH,DINNER', associated_cuisines text NOT NULL DEFAULT 'Popular across Nigeria',
  default_soup text, default_swallow text, default_protein text, ingredients text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS soups (
  id text PRIMARY KEY, name text NOT NULL UNIQUE, region_cuisine text NOT NULL DEFAULT '', description text NOT NULL DEFAULT '',
  ingredients text NOT NULL DEFAULT '', is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS swallows (
  id text PRIMARY KEY, name text NOT NULL UNIQUE, base_ingredient text NOT NULL DEFAULT '', compatible_soups text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS proteins (
  id text PRIMARY KEY, name text NOT NULL UNIQUE, category text NOT NULL DEFAULT '', is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS pepper_soups (
  id text PRIMARY KEY, name text NOT NULL UNIQUE, protein_base text NOT NULL DEFAULT '', suitable_pairings text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS drinks (
  id text PRIMARY KEY, name text NOT NULL UNIQUE, type text NOT NULL DEFAULT '', ingredients text NOT NULL DEFAULT '',
  is_traditional boolean NOT NULL DEFAULT true, region_cuisine text NOT NULL DEFAULT '', is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS user_preferences (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category text NOT NULL, item_name text NOT NULL, level text NOT NULL,
  UNIQUE (user_id, category, item_name)
);
CREATE TABLE IF NOT EXISTS meal_exclusions (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_name text NOT NULL, reason text NOT NULL DEFAULT 'User preference',
  is_temporary_unavailable boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS meal_exclusions_user_idx ON meal_exclusions (user_id);

CREATE TABLE IF NOT EXISTS weekly_plans (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL, start_date text NOT NULL, is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS weekly_plans_user_idx ON weekly_plans (user_id, is_active);
CREATE TABLE IF NOT EXISTS meal_slots (
  id text PRIMARY KEY, plan_id text NOT NULL REFERENCES weekly_plans(id) ON DELETE CASCADE,
  day_of_week int NOT NULL, meal_period text NOT NULL, meal_name text NOT NULL,
  protein_name text, soup_name text, swallow_name text, drink_name text,
  is_locked boolean NOT NULL DEFAULT false, is_completed boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS meal_slots_plan_idx ON meal_slots (plan_id);
CREATE TABLE IF NOT EXISTS meal_history (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date text NOT NULL, day_name text NOT NULL, meal_period text NOT NULL, meal_name text NOT NULL,
  protein_name text, soup_name text, swallow_name text, drink_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS meal_history_user_idx ON meal_history (user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS shopping_list_items (
  id text PRIMARY KEY, plan_id text NOT NULL REFERENCES weekly_plans(id) ON DELETE CASCADE,
  category text NOT NULL, item_name text NOT NULL, quantity text NOT NULL,
  is_purchased boolean NOT NULL DEFAULT false, is_custom boolean NOT NULL DEFAULT false,
  price double precision NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS shopping_list_plan_idx ON shopping_list_items (plan_id);
CREATE TABLE IF NOT EXISTS pantry_items (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL, category text NOT NULL, quantity text NOT NULL DEFAULT 'In Stock',
  is_available boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pantry_items_user_idx ON pantry_items (user_id);

CREATE TABLE IF NOT EXISTS vendors (
  id text PRIMARY KEY, user_id text REFERENCES users(id) ON DELETE SET NULL,
  business_name text NOT NULL, contact_name text NOT NULL, phone text NOT NULL, email text NOT NULL DEFAULT '',
  address text NOT NULL, market_hub text NOT NULL DEFAULT '', city text NOT NULL DEFAULT 'Lagos', state text NOT NULL DEFAULT 'Lagos',
  pickup_available boolean NOT NULL DEFAULT true, dispatch_available boolean NOT NULL DEFAULT true,
  description text NOT NULL DEFAULT '', specialties text NOT NULL DEFAULT '',
  is_verified boolean NOT NULL DEFAULT false, status text NOT NULL DEFAULT 'ACTIVE', is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS vendors_user_idx ON vendors (user_id);
CREATE TABLE IF NOT EXISTS vendor_inventory (
  id text PRIMARY KEY, vendor_id text NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  product_name text NOT NULL, category text NOT NULL, unit text NOT NULL DEFAULT 'kg',
  price double precision NOT NULL, stock_quantity int NOT NULL DEFAULT 50, minimum_order_quantity int NOT NULL DEFAULT 1,
  available boolean NOT NULL DEFAULT true, description text NOT NULL DEFAULT '', is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS vendor_inventory_vendor_idx ON vendor_inventory (vendor_id);
CREATE TABLE IF NOT EXISTS shopping_requests (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  household_name text NOT NULL, vendor_id text NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  vendor_business_name text NOT NULL, total_estimated_amount double precision NOT NULL DEFAULT 0,
  fulfillment_type text NOT NULL DEFAULT 'PICKUP', delivery_address text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'PENDING_VENDOR_ACCEPTANCE', rejection_reason text,
  vendor_phone text NOT NULL DEFAULT '', pickup_location text NOT NULL DEFAULT '',
  dispatch_name text NOT NULL DEFAULT '', dispatch_phone text NOT NULL DEFAULT '', dispatch_reference text NOT NULL DEFAULT '',
  final_total double precision NOT NULL DEFAULT 0, is_demo boolean NOT NULL DEFAULT false,
  hidden_by_vendor boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz, ready_at timestamptz, completed_at timestamptz
);
CREATE INDEX IF NOT EXISTS shopping_requests_user_idx ON shopping_requests (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS shopping_requests_vendor_idx ON shopping_requests (vendor_id, created_at DESC);
CREATE TABLE IF NOT EXISTS shopping_request_items (
  id text PRIMARY KEY, request_id text NOT NULL REFERENCES shopping_requests(id) ON DELETE CASCADE,
  product_name text NOT NULL, category text NOT NULL, quantity_requested text NOT NULL,
  unit_price_at_request double precision NOT NULL, total_price double precision NOT NULL,
  is_available_at_vendor boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS shopping_request_items_req_idx ON shopping_request_items (request_id);
CREATE TABLE IF NOT EXISTS notifications (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'ORDER_STATUS', title text NOT NULL, message text NOT NULL,
  related_order_id text, vendor_name text, vendor_phone text, pickup_location text,
  dispatch_name text, dispatch_phone text, dispatch_reference text, order_status text,
  is_read boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications (user_id, created_at DESC);
`;

/** Additive changes for databases created by an earlier version. Idempotent; runs on every cold start. */
export const MIGRATIONS_SQL = `
ALTER TABLE users ADD COLUMN IF NOT EXISTS gemini_key_enc text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS wallet_kobo bigint NOT NULL DEFAULT 0 CHECK (wallet_kobo >= 0);
ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code text;
CREATE UNIQUE INDEX IF NOT EXISTS users_referral_code_idx ON users (referral_code);
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL, amount_kobo bigint NOT NULL, balance_after_kobo bigint NOT NULL DEFAULT 0,
  reference text UNIQUE, description text NOT NULL DEFAULT '', related_order_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wallet_transactions_user_idx ON wallet_transactions (user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS payments (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reference text NOT NULL UNIQUE, amount_kobo bigint NOT NULL CHECK (amount_kobo > 0),
  status text NOT NULL DEFAULT 'PENDING', purpose text NOT NULL DEFAULT 'TOPUP',
  created_at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz
);
CREATE INDEX IF NOT EXISTS payments_user_idx ON payments (user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS referrals (
  id text PRIMARY KEY, referrer_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referred_id text NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'PENDING', referrer_reward_kobo bigint NOT NULL DEFAULT 0, friend_reward_kobo bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(), rewarded_at timestamptz
);
CREATE INDEX IF NOT EXISTS referrals_referrer_idx ON referrals (referrer_id);
CREATE TABLE IF NOT EXISTS app_settings (key text PRIMARY KEY, value text NOT NULL);
CREATE TABLE IF NOT EXISTS bank_accounts (
  user_id text PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  provider text NOT NULL, bank_code text NOT NULL, bank_name text NOT NULL,
  account_number text NOT NULL, account_name text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS withdrawals (
  id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_kobo bigint NOT NULL CHECK (amount_kobo > 0), status text NOT NULL DEFAULT 'PENDING_APPROVAL',
  provider text, reference text NOT NULL UNIQUE, provider_transfer_id text,
  bank_code text NOT NULL, bank_name text NOT NULL, account_number text NOT NULL, account_name text NOT NULL,
  failure_reason text, decided_by text, created_at timestamptz NOT NULL DEFAULT now(), decided_at timestamptz, completed_at timestamptz
);
CREATE INDEX IF NOT EXISTS withdrawals_user_idx ON withdrawals (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS withdrawals_status_idx ON withdrawals (status, created_at);
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS fee_kobo bigint NOT NULL DEFAULT 0;
ALTER TABLE shopping_requests ADD COLUMN IF NOT EXISTS commission_kobo bigint NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS platform_earnings (
  id text PRIMARY KEY, type text NOT NULL, amount_kobo bigint NOT NULL, reference text NOT NULL UNIQUE,
  related_order_id text, related_withdrawal_id text, description text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS platform_earnings_created_idx ON platform_earnings (created_at DESC);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'paystack';
ALTER TABLE shopping_requests ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'UNPAID';
ALTER TABLE shopping_requests ADD COLUMN IF NOT EXISTS paid_kobo bigint NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS vendor_riders (
  id text PRIMARY KEY, vendor_id text NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  added_by text REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL, phone text NOT NULL, vehicle text NOT NULL DEFAULT 'Motorcycle', plate_number text NOT NULL DEFAULT '',
  available boolean NOT NULL DEFAULT true, is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
-- Raised when the password changes; a login carries the number it was made with and ends when it no longer matches.
ALTER TABLE users ADD COLUMN IF NOT EXISTS session_version int NOT NULL DEFAULT 0;
-- Where a sign-in attempt came from: a scrambled network, or a device that signed in to this account before.
ALTER TABLE login_attempts ADD COLUMN IF NOT EXISTS client text;
-- Requests counted per person or network (see lib/server/limits.ts).
CREATE TABLE IF NOT EXISTS rate_limits (bucket text PRIMARY KEY, ends_at timestamptz NOT NULL, used int NOT NULL);

CREATE INDEX IF NOT EXISTS vendor_riders_vendor_idx ON vendor_riders (vendor_id);
ALTER TABLE shopping_requests ADD COLUMN IF NOT EXISTS rider_id text;
ALTER TABLE pantry_items ADD COLUMN IF NOT EXISTS test_stock text;

-- Cooking alerts: a phone notification at the time chosen for each meal.
CREATE TABLE IF NOT EXISTS cook_alert_settings (
  user_id text PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  breakfast_time text, lunch_time text, dinner_time text,
  time_zone text NOT NULL DEFAULT 'Africa/Lagos',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  p256dh text NOT NULL, auth text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx ON push_subscriptions (user_id);
CREATE TABLE IF NOT EXISTS cook_alert_log (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE, day date NOT NULL, meal_period text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, day, meal_period)
);
-- One-time tickets the alert timer uses to call the website (see neon/cook-alert-timer).
CREATE TABLE IF NOT EXISTS cook_alert_tickets (id text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now());

-- "Ask the chef" calls in the last day, counted per user and for the shared key (see lib/server/chef-limit.ts).
CREATE TABLE IF NOT EXISTS chef_usage (id bigserial PRIMARY KEY, bucket text NOT NULL, used_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS chef_usage_bucket_idx ON chef_usage (bucket, used_at);

-- Dishes found online, kept apart from the catalogue. Only an administrator's approval copies one into meals.
CREATE TABLE IF NOT EXISTS found_dishes (
  id text PRIMARY KEY, name text NOT NULL, name_key text NOT NULL UNIQUE, other_names text NOT NULL DEFAULT '',
  source text NOT NULL, source_url text NOT NULL, wikidata_id text,
  status text NOT NULL DEFAULT 'PENDING', found_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz, decided_by text REFERENCES users(id) ON DELETE SET NULL, meal_id text REFERENCES meals(id) ON DELETE SET NULL
);
`;
