import type {
  Address,
  Brand,
  Category,
  Coupon,
  Order,
  Product,
  Review,
  User,
} from './types';

export type SqlDialect = 'mysql' | 'postgres' | 'supabase';

interface ExportPayload {
  categories: Category[];
  brands: Brand[];
  products: Product[];
  coupons: Coupon[];
  reviews: Review[];
  orders: Order[];
  addresses: Address[];
  users: User[];
}

function sqlString(value: string | undefined | null, dialect: SqlDialect): string {
  if (value === undefined || value === null) return 'NULL';
  const normalized = value.replace(/\r\n/g, '\n');
  if (dialect === 'mysql') {
    const escaped = normalized
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\n/g, '\\n');
    return `'${escaped}'`;
  }
  const escaped = normalized.replace(/'/g, "''");
  return `'${escaped}'`;
}

function sqlBool(value: boolean | undefined, dialect: SqlDialect): string {
  if (dialect === 'mysql') return value ? '1' : '0';
  return value ? 'TRUE' : 'FALSE';
}

function sqlJson(value: unknown, dialect: SqlDialect): string {
  if (value === undefined || value === null) return 'NULL';
  const json = JSON.stringify(value);
  return dialect === 'mysql'
    ? sqlString(json, dialect)
    : `${sqlString(json, dialect)}::jsonb`;
}

function sqlDate(value: string | undefined): string {
  if (!value) return 'CURRENT_TIMESTAMP';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'CURRENT_TIMESTAMP';
  const iso = parsed.toISOString().slice(0, 19).replace('T', ' ');
  return `'${iso}'`;
}

export function generateVardoraSql(
  data: ExportPayload,
  dialect: SqlDialect = 'mysql'
): string {
  const isMySql = dialect === 'mysql';
  const lines: string[] = [];

  const title = isMySql
    ? 'MySQL 8+ / MariaDB / phpMyAdmin (XAMPP)'
    : dialect === 'supabase'
    ? 'Supabase (PostgreSQL + Row Level Security)'
    : 'PostgreSQL 14+ / pgAdmin / psql';

  lines.push(`-- =====================================================================`);
  lines.push(`-- VARDORA - Kids Toy Shop Database Schema & Seed Data`);
  lines.push(`-- Dialect  : ${title}`);
  lines.push(`-- Currency : INR (Indian Rupee)`);
  lines.push(`-- Products : ${data.products.length} toys across ${data.categories.length} categories`);
  lines.push(`-- Generated: ${new Date().toISOString()}`);
  lines.push(`-- =====================================================================`);
  lines.push('');

  if (isMySql) {
    lines.push('CREATE DATABASE IF NOT EXISTS `vardora_shop`');
    lines.push('  CHARACTER SET utf8mb4');
    lines.push('  COLLATE utf8mb4_unicode_ci;');
    lines.push('USE `vardora_shop`;');
    lines.push('');
    lines.push('SET FOREIGN_KEY_CHECKS = 0;');
    lines.push('');
  } else {
    lines.push('BEGIN;');
    lines.push('');
  }

  // Drop order
  const dropTables = [
    'contact_messages',
    'cart_items',
    'wishlists',
    'reviews',
    'order_items',
    'orders',
    'addresses',
    'coupons',
    'products',
    'brands',
    'categories',
    'users',
  ];
  for (const table of dropTables) {
    lines.push(
      isMySql ? `DROP TABLE IF EXISTS \`${table}\`;` : `DROP TABLE IF EXISTS ${table} CASCADE;`
    );
  }
  lines.push('');

  // Schema definitions
  if (isMySql) {
    lines.push(`CREATE TABLE categories (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  image_url VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE brands (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  logo_url VARCHAR(255) NOT NULL,
  tagline VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
  id VARCHAR(80) PRIMARY KEY,
  sku VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  short_subtitle VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  category_slug VARCHAR(120) NOT NULL,
  brand_name VARCHAR(120) NOT NULL,
  age_group VARCHAR(32) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2) NOT NULL,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  review_count INT NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  image_url VARCHAR(255) NOT NULL,
  gallery_json JSON NULL,
  is_best_seller TINYINT(1) NOT NULL DEFAULT 0,
  is_new_arrival TINYINT(1) NOT NULL DEFAULT 0,
  is_on_sale TINYINT(1) NOT NULL DEFAULT 0,
  material VARCHAR(255) NULL,
  dimensions VARCHAR(120) NULL,
  weight VARCHAR(80) NULL,
  safety_cert VARCHAR(160) NULL,
  highlights_json JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_products_category (category_slug),
  INDEX idx_products_brand (brand_name),
  INDEX idx_products_age (age_group),
  CONSTRAINT fk_products_category FOREIGN KEY (category_slug) REFERENCES categories(slug)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  phone VARCHAR(40) NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE addresses (
  id VARCHAR(80) PRIMARY KEY,
  user_id VARCHAR(80) NOT NULL,
  label VARCHAR(60) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(80) NOT NULL DEFAULT 'India',
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE coupons (
  code VARCHAR(40) PRIMARY KEY,
  type ENUM('percent', 'fixed') NOT NULL,
  value DECIMAL(10, 2) NOT NULL,
  min_order DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  description VARCHAR(255) NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id VARCHAR(40) PRIMARY KEY,
  user_id VARCHAR(80) NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(190) NOT NULL,
  shipping_label VARCHAR(60) NOT NULL,
  shipping_full_name VARCHAR(120) NOT NULL,
  shipping_phone VARCHAR(40) NOT NULL,
  shipping_street VARCHAR(255) NOT NULL,
  shipping_city VARCHAR(100) NOT NULL,
  shipping_state VARCHAR(100) NOT NULL,
  shipping_postal_code VARCHAR(20) NOT NULL,
  shipping_country VARCHAR(80) NOT NULL DEFAULT 'India',
  subtotal DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  coupon_code VARCHAR(40) NULL,
  shipping_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total DECIMAL(10, 2) NOT NULL,
  payment_method ENUM('card', 'paypal', 'cod') NOT NULL,
  payment_status ENUM('Paid', 'Pending on Delivery') NOT NULL,
  status ENUM('Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Processing',
  tracking_number VARCHAR(80) NOT NULL,
  estimated_delivery VARCHAR(60) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(40) NOT NULL,
  product_id VARCHAR(80) NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  INDEX idx_order_items_order (order_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reviews (
  id VARCHAR(80) PRIMARY KEY,
  product_id VARCHAR(80) NOT NULL,
  author VARCHAR(120) NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(180) NOT NULL,
  comment TEXT NOT NULL,
  review_date DATE NOT NULL,
  verified TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE wishlists (
  user_id VARCHAR(80) NOT NULL,
  product_id VARCHAR(80) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_wishlists_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlists_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cart_items (
  user_id VARCHAR(80) NOT NULL,
  product_id VARCHAR(80) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE contact_messages (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);
  } else {
    lines.push(`CREATE TABLE categories (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  image_url VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE brands (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  logo_url VARCHAR(255) NOT NULL,
  tagline VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE products (
  id VARCHAR(80) PRIMARY KEY,
  sku VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  short_subtitle VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  category_slug VARCHAR(120) NOT NULL REFERENCES categories(slug) ON UPDATE CASCADE ON DELETE RESTRICT,
  brand_name VARCHAR(120) NOT NULL,
  age_group VARCHAR(32) NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  original_price NUMERIC(10, 2) NOT NULL,
  rating NUMERIC(3, 2) NOT NULL DEFAULT 0.00,
  review_count INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  image_url VARCHAR(255) NOT NULL,
  gallery_json JSONB,
  is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  is_on_sale BOOLEAN NOT NULL DEFAULT FALSE,
  material VARCHAR(255),
  dimensions VARCHAR(120),
  weight VARCHAR(80),
  safety_cert VARCHAR(160),
  highlights_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category_slug);
CREATE INDEX idx_products_brand ON products(brand_name);
CREATE INDEX idx_products_age ON products(age_group);

CREATE TABLE users (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  phone VARCHAR(40),
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE addresses (
  id VARCHAR(80) PRIMARY KEY,
  user_id VARCHAR(80) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label VARCHAR(60) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(80) NOT NULL DEFAULT 'India',
  is_default BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE coupons (
  code VARCHAR(40) PRIMARY KEY,
  type VARCHAR(20) NOT NULL CHECK (type IN ('percent', 'fixed')),
  value NUMERIC(10, 2) NOT NULL,
  min_order NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  description VARCHAR(255) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
  id VARCHAR(40) PRIMARY KEY,
  user_id VARCHAR(80),
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(190) NOT NULL,
  shipping_label VARCHAR(60) NOT NULL,
  shipping_full_name VARCHAR(120) NOT NULL,
  shipping_phone VARCHAR(40) NOT NULL,
  shipping_street VARCHAR(255) NOT NULL,
  shipping_city VARCHAR(100) NOT NULL,
  shipping_state VARCHAR(100) NOT NULL,
  shipping_postal_code VARCHAR(20) NOT NULL,
  shipping_country VARCHAR(80) NOT NULL DEFAULT 'India',
  subtotal NUMERIC(10, 2) NOT NULL,
  discount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  coupon_code VARCHAR(40),
  shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  total NUMERIC(10, 2) NOT NULL,
  payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('card', 'paypal', 'cod')),
  payment_status VARCHAR(30) NOT NULL CHECK (payment_status IN ('Paid', 'Pending on Delivery')),
  status VARCHAR(20) NOT NULL DEFAULT 'Processing' CHECK (status IN ('Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled')),
  tracking_number VARCHAR(80) NOT NULL,
  estimated_delivery VARCHAR(60) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id VARCHAR(40) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id VARCHAR(80) NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name VARCHAR(180) NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL,
  quantity INTEGER NOT NULL
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

CREATE TABLE reviews (
  id VARCHAR(80) PRIMARY KEY,
  product_id VARCHAR(80) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author VARCHAR(120) NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(180) NOT NULL,
  comment TEXT NOT NULL,
  review_date DATE NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE wishlists (
  user_id VARCHAR(80) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id VARCHAR(80) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE cart_items (
  user_id VARCHAR(80) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id VARCHAR(80) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE contact_messages (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`);
    if (dialect === 'supabase') {
      lines.push('');
      lines.push('-- Enable Row Level Security (RLS) across all tables');
      for (const tbl of [
        'categories',
        'brands',
        'products',
        'users',
        'addresses',
        'coupons',
        'orders',
        'order_items',
        'reviews',
        'wishlists',
        'cart_items',
        'contact_messages',
      ]) {
        lines.push(`ALTER TABLE ${tbl} ENABLE ROW LEVEL SECURITY;`);
      }
      lines.push('');
      lines.push('-- Public read policies for storefront catalog only');
      lines.push(`CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);`);
      lines.push(`CREATE POLICY "Public read brands" ON brands FOR SELECT USING (true);`);
      lines.push(`CREATE POLICY "Public read products" ON products FOR SELECT USING (true);`);
      lines.push(`CREATE POLICY "Public read reviews" ON reviews FOR SELECT USING (true);`);
      lines.push(`CREATE POLICY "Public read active coupons" ON coupons FOR SELECT USING (active = true);`);
      lines.push('');
      lines.push('-- Insert-only policies for storefront forms & checkout (reads/updates stay locked)');
      lines.push(`CREATE POLICY "Allow submit contact messages" ON contact_messages FOR INSERT WITH CHECK (true);`);
      lines.push(`CREATE POLICY "Allow submit product reviews" ON reviews FOR INSERT WITH CHECK (rating BETWEEN 1 AND 5);`);
      lines.push(`CREATE POLICY "Allow create orders" ON orders FOR INSERT WITH CHECK (total >= 0);`);
      lines.push(`CREATE POLICY "Allow create order items" ON order_items FOR INSERT WITH CHECK (quantity > 0);`);
      lines.push('-- Private reads/updates (users, addresses, orders, order_items, wishlists, cart_items, contact_messages)');
      lines.push('-- remain strictly locked to server-side service_role access only.');
    }
  }

  lines.push('');
  lines.push('-- =====================================================================');
  lines.push(`-- SEED DATA: CATEGORIES (${data.categories.length})`);
  lines.push('-- =====================================================================');
  for (const c of data.categories) {
    lines.push(
      `INSERT INTO categories (id, name, slug, image_url, description) VALUES (${sqlString(c.id, dialect)}, ${sqlString(c.name, dialect)}, ${sqlString(c.slug, dialect)}, ${sqlString(c.image, dialect)}, ${sqlString(c.description, dialect)});`
    );
  }

  lines.push('');
  lines.push('-- =====================================================================');
  lines.push(`-- SEED DATA: BRANDS (${data.brands.length})`);
  lines.push('-- =====================================================================');
  for (const b of data.brands) {
    lines.push(
      `INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES (${sqlString(b.id, dialect)}, ${sqlString(b.name, dialect)}, ${sqlString(b.slug, dialect)}, ${sqlString(b.logo, dialect)}, ${sqlString(b.tagline, dialect)});`
    );
  }

  lines.push('');
  lines.push('-- =====================================================================');
  lines.push(`-- SEED DATA: PRODUCTS (${data.products.length} TOYS, INR)`);
  lines.push('-- =====================================================================');
  for (const p of data.products) {
    lines.push(
      `INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES (${sqlString(p.id, dialect)}, ${sqlString(p.sku, dialect)}, ${sqlString(p.name, dialect)}, ${sqlString(p.shortSubtitle, dialect)}, ${sqlString(p.description, dialect)}, ${sqlString(p.category, dialect)}, ${sqlString(p.brand, dialect)}, ${sqlString(p.ageGroup, dialect)}, ${p.price.toFixed(2)}, ${p.originalPrice.toFixed(2)}, ${p.rating.toFixed(2)}, ${p.reviewCount}, ${p.stock}, ${sqlString(p.image, dialect)}, ${sqlJson(p.gallery ?? [p.image], dialect)}, ${sqlBool(p.isBestSeller, dialect)}, ${sqlBool(p.isNewArrival, dialect)}, ${sqlBool(p.isOnSale, dialect)}, ${sqlString(p.material, dialect)}, ${sqlString(p.dimensions, dialect)}, ${sqlString(p.weight, dialect)}, ${sqlString(p.safetyCert, dialect)}, ${sqlJson(p.highlights ?? null, dialect)});`
    );
  }

  lines.push('');
  lines.push('-- =====================================================================');
  lines.push(`-- SEED DATA: USERS (${data.users.length}) - Replace password_hash with bcrypt/argon2`);
  lines.push('-- =====================================================================');
  for (const u of data.users) {
    lines.push(
      `INSERT INTO users (id, name, email, role, phone, password_hash, created_at) VALUES (${sqlString(u.id, dialect)}, ${sqlString(u.name, dialect)}, ${sqlString(u.email, dialect)}, ${sqlString(u.role, dialect)}, ${sqlString(u.phone, dialect)}, ${sqlString('REPLACE_WITH_BCRYPT_HASH', dialect)}, ${sqlDate(u.createdAt)});`
    );
  }

  lines.push('');
  lines.push('-- =====================================================================');
  const exportableUserIds = new Set(data.users.map((u) => u.id));
  const exportableAddresses = data.addresses.filter((a) => exportableUserIds.has(a.userId));
  lines.push(`-- SEED DATA: ADDRESSES (${exportableAddresses.length})`);
  lines.push('-- =====================================================================');
  for (const a of exportableAddresses) {
    lines.push(
      `INSERT INTO addresses (id, user_id, label, full_name, phone, street, city, state, postal_code, country, is_default) VALUES (${sqlString(a.id, dialect)}, ${sqlString(a.userId, dialect)}, ${sqlString(a.label, dialect)}, ${sqlString(a.fullName, dialect)}, ${sqlString(a.phone, dialect)}, ${sqlString(a.street, dialect)}, ${sqlString(a.city, dialect)}, ${sqlString(a.state, dialect)}, ${sqlString(a.postalCode, dialect)}, ${sqlString(a.country, dialect)}, ${sqlBool(a.isDefault, dialect)});`
    );
  }

  lines.push('');
  lines.push('-- =====================================================================');
  lines.push(`-- SEED DATA: COUPONS (${data.coupons.length})`);
  lines.push('-- =====================================================================');
  for (const cp of data.coupons) {
    lines.push(
      `INSERT INTO coupons (code, type, value, min_order, description, active) VALUES (${sqlString(cp.code, dialect)}, ${sqlString(cp.type, dialect)}, ${cp.value.toFixed(2)}, ${cp.minOrder.toFixed(2)}, ${sqlString(cp.description, dialect)}, ${sqlBool(cp.active, dialect)});`
    );
  }

  lines.push('');
  lines.push('-- =====================================================================');
  lines.push(`-- SEED DATA: ORDERS & ORDER ITEMS (${data.orders.length})`);
  lines.push('-- =====================================================================');
  for (const o of data.orders) {
    const addr = o.shippingAddress;
    lines.push(
      `INSERT INTO orders (id, user_id, customer_name, customer_email, shipping_label, shipping_full_name, shipping_phone, shipping_street, shipping_city, shipping_state, shipping_postal_code, shipping_country, subtotal, discount, coupon_code, shipping_fee, total, payment_method, payment_status, status, tracking_number, estimated_delivery, created_at) VALUES (${sqlString(o.id, dialect)}, ${sqlString(o.userId, dialect)}, ${sqlString(o.customerName, dialect)}, ${sqlString(o.customerEmail, dialect)}, ${sqlString(addr.label, dialect)}, ${sqlString(addr.fullName, dialect)}, ${sqlString(addr.phone, dialect)}, ${sqlString(addr.street, dialect)}, ${sqlString(addr.city, dialect)}, ${sqlString(addr.state, dialect)}, ${sqlString(addr.postalCode, dialect)}, ${sqlString(addr.country, dialect)}, ${o.subtotal.toFixed(2)}, ${o.discount.toFixed(2)}, ${sqlString(o.couponCode ?? null, dialect)}, ${o.shippingFee.toFixed(2)}, ${o.total.toFixed(2)}, ${sqlString(o.paymentMethod, dialect)}, ${sqlString(o.paymentStatus, dialect)}, ${sqlString(o.status, dialect)}, ${sqlString(o.trackingNumber, dialect)}, ${sqlString(o.estimatedDelivery, dialect)}, ${sqlDate(o.createdAt)});`
    );
    for (const item of o.items) {
      lines.push(
        `INSERT INTO order_items (order_id, product_id, product_name, image_url, unit_price, quantity) VALUES (${sqlString(o.id, dialect)}, ${sqlString(item.productId, dialect)}, ${sqlString(item.name, dialect)}, ${sqlString(item.image, dialect)}, ${item.price.toFixed(2)}, ${item.quantity});`
      );
    }
  }

  lines.push('');
  lines.push('-- =====================================================================');
  lines.push(`-- SEED DATA: REVIEWS (${data.reviews.length})`);
  lines.push('-- =====================================================================');
  for (const r of data.reviews) {
    lines.push(
      `INSERT INTO reviews (id, product_id, author, rating, title, comment, review_date, verified) VALUES (${sqlString(r.id, dialect)}, ${sqlString(r.productId, dialect)}, ${sqlString(r.author, dialect)}, ${r.rating}, ${sqlString(r.title, dialect)}, ${sqlString(r.comment, dialect)}, ${sqlString(r.date, dialect)}, ${sqlBool(r.verified, dialect)});`
    );
  }

  lines.push('');
  if (isMySql) {
    lines.push('SET FOREIGN_KEY_CHECKS = 1;');
  } else {
    lines.push('COMMIT;');
  }
  lines.push('');

  return lines.join('\n');
}
