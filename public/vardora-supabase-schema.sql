-- =====================================================================
-- VARDORA - Kids Toy Shop Database Schema & Seed Data
-- Dialect  : Supabase (PostgreSQL + Row Level Security)
-- Currency : INR (Indian Rupee)
-- Products : 28 toys across 8 categories
-- Generated: 2026-12-24T06:44:39.955Z
-- =====================================================================

BEGIN;

DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS wishlists CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS addresses CASCADE;
DROP TABLE IF EXISTS coupons CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS brands CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE categories (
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
);

-- Enable Row Level Security (RLS) across all tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Public read policies for storefront catalog only
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read brands" ON brands FOR SELECT USING (true);
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Public read reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Public read active coupons" ON coupons FOR SELECT USING (active = true);

-- Insert-only policies for storefront forms & checkout (reads/updates stay locked)
CREATE POLICY "Allow submit contact messages" ON contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow submit product reviews" ON reviews FOR INSERT WITH CHECK (rating BETWEEN 1 AND 5);
CREATE POLICY "Allow create orders" ON orders FOR INSERT WITH CHECK (total >= 0);
CREATE POLICY "Allow create order items" ON order_items FOR INSERT WITH CHECK (quantity > 0);
-- Private reads/updates (users, addresses, orders, order_items, wishlists, cart_items, contact_messages)
-- remain strictly locked to server-side service_role access only.

-- =====================================================================
-- SEED DATA: CATEGORIES (8)
-- =====================================================================
INSERT INTO categories (id, name, slug, image_url, description) VALUES ('cat-stuffed', 'Stuffed Toys', 'stuffed-toys', '/assets/vardora/cat-stuffed-toys.png', 'Ultra-soft plush companions made for bedtime cuddles and imaginative adventures.');
INSERT INTO categories (id, name, slug, image_url, description) VALUES ('cat-blocks', 'Building Blocks', 'building-blocks', '/assets/vardora/cat-building-blocks.png', 'Colorful interlocking and solid wood sets that build spatial skills and creativity.');
INSERT INTO categories (id, name, slug, image_url, description) VALUES ('cat-rc', 'Remote Control', 'remote-control', '/assets/vardora/cat-remote-control.png', 'All-terrain monster trucks, drift racers, and smart programmable robots.');
INSERT INTO categories (id, name, slug, image_url, description) VALUES ('cat-wooden', 'Wooden Toys', 'wooden-toys', '/assets/vardora/cat-wooden-toys.png', 'Heirloom-quality Montessori toys finished with child-safe non-toxic paints.');
INSERT INTO categories (id, name, slug, image_url, description) VALUES ('cat-arts', 'Arts & Crafts', 'arts-crafts', '/assets/vardora/cat-arts-crafts.png', 'Complete drawing, painting, and sculpting kits for budding young artists.');
INSERT INTO categories (id, name, slug, image_url, description) VALUES ('cat-baby', 'Baby Toys', 'baby-toys', '/assets/vardora/cat-baby-toys.png', 'Gentle sensory rattles, teethers, and discovery toys for little hands.');
INSERT INTO categories (id, name, slug, image_url, description) VALUES ('cat-puzzles', 'Puzzles & Games', 'puzzles-games', '/assets/vardora/cat-puzzles-games.png', 'Family board games and richly illustrated jigsaw puzzles for every skill level.');
INSERT INTO categories (id, name, slug, image_url, description) VALUES ('cat-action', 'Action Figures', 'action-figures', '/assets/vardora/cat-action-figures.png', 'Roaring dinosaurs, heroic figures, and adventure playsets ready for storytelling.');

-- =====================================================================
-- SEED DATA: BRANDS (8)
-- =====================================================================
INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES ('brand-lego', 'LEGO', 'lego', '/assets/vardora/brand-lego.png', 'Endless brick building adventures.');
INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES ('brand-fisher-price', 'Fisher-Price', 'fisher-price', '/assets/vardora/brand-fisher-price.png', 'Trusted early learning favorites.');
INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES ('brand-hot-wheels', 'Hot Wheels', 'hot-wheels', '/assets/vardora/brand-hot-wheels.png', 'High-speed racing thrills.');
INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES ('brand-nerf', 'Nerf', 'nerf', '/assets/vardora/brand-nerf.png', 'Active outdoor foam play.');
INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES ('brand-barbie', 'Barbie', 'barbie', '/assets/vardora/brand-barbie.png', 'Inspiring boundless storytelling.');
INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES ('brand-play-doh', 'Play-Doh', 'play-doh', '/assets/vardora/brand-play-doh.png', 'Shape, squish, and imagine.');
INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES ('brand-vtech', 'VTech', 'vtech', '/assets/vardora/brand-vtech.png', 'Smart interactive learning tech.');
INSERT INTO brands (id, name, slug, logo_url, tagline) VALUES ('brand-little-people', 'Little People', 'little-people', '/assets/vardora/brand-little-people.png', 'Big discoveries for tiny hands.');

-- =====================================================================
-- SEED DATA: PRODUCTS (28 TOYS, INR)
-- =====================================================================
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-cute-teddy-bear', 'VRD-PLU-001', 'Cute Teddy Bear', 'Soft Plush Toy', 'An irresistibly soft honey-caramel plush bear stitched with safety-locked embroidered eyes and a silky bow tie — built for bedtime cuddles and years of gentle play.', 'stuffed-toys', 'Fisher-Price', '0-2 Years', 1299.00, 1699.00, 4.80, 164, 38, '/assets/vardora/prod-teddy-bear.png', '["/assets/vardora/prod-teddy-bear.png"]'::jsonb, TRUE, FALSE, TRUE, 'Ultra-soft organic plush & recycled cotton fill', '32 cm × 22 cm × 18 cm', '340 g', 'ASTM F963 & EN71 Certified', '["Machine washable gentle cycle","Embroidered baby-safe eyes","Gift-ready ribbon bow"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-plush-honey-bunny', 'VRD-PLU-002', 'Honey Bunny Plush', 'Floppy-Ear Cuddle Pal', 'Velvety warm cream bunny featuring extra-long floppy ears, weighted bean paws, and a huggable rounded tummy made for peaceful naps and travel.', 'stuffed-toys', 'Little People', '0-2 Years', 999.00, 1299.00, 4.90, 112, 42, '/assets/vardora/prod-bunny-plush.jpg', '["/assets/vardora/prod-bunny-plush.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Velboa microfiber plush & hypoallergenic stuffing', '30 cm × 16 cm × 14 cm', '280 g', 'EN71 & BIS Safety Certified', '["Whisper-soft floppy ears for soothing","Zero detachable small parts","Double-stitched heirloom seams"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-crochet-dino', 'VRD-PLU-003', 'Handmade Crochet Dino', 'Soft Cotton Knit Plush', 'Hand-crocheted sage-green dinosaur with golden stitched spikes and a woven VARDORA tag — soft, breathable, and sized just right for little hands and nursery shelves.', 'stuffed-toys', 'Little People', '0-2 Years', 1199.00, 1499.00, 4.90, 84, 26, '/assets/vardora/prod-crochet-dino.jpg', '["/assets/vardora/prod-crochet-dino.jpg"]'::jsonb, FALSE, TRUE, TRUE, '100% combed organic cotton yarn & hypoallergenic fill', '24 cm × 16 cm × 12 cm', '210 g', 'EN71 & BIS Safety Certified', '["Individually hand-crocheted stitches","Golden soft dorsal spikes","Baby-safe embroidered eyes"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-crochet-bunny', 'VRD-PLU-004', 'Handmade Crochet Bunny', 'Heirloom Knit Companion', 'Sweet cream crochet bunny dressed in a warm peach knit frock with a golden blossom detail and genuine VARDORA woven hem tag — crafted for cozy snuggles.', 'stuffed-toys', 'Fisher-Price', '0-2 Years', 1099.00, 1399.00, 4.90, 96, 30, '/assets/vardora/prod-crochet-bunny.jpg', '["/assets/vardora/prod-crochet-bunny.jpg"]'::jsonb, FALSE, TRUE, TRUE, '100% soft cotton yarn & recycled poly-fill', '28 cm × 14 cm × 11 cm', '220 g', 'EN71 & BIS Safety Certified', '["Hand-knitted peach dress accent","Breathable baby-friendly cotton","Zero loose plastic parts"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-crochet-bear', 'VRD-PLU-005', 'Crochet Teddy in Overalls', 'Warm Caramel Knit Bear', 'A charming caramel-brown crochet teddy bear wearing olive-chocolate knit overalls with a stitched VARDORA pocket tag, made for bedtime stories and keepsake gifting.', 'stuffed-toys', 'Fisher-Price', '0-2 Years', 1149.00, 1449.00, 4.80, 79, 28, '/assets/vardora/prod-crochet-bear.jpg', '["/assets/vardora/prod-crochet-bear.jpg"]'::jsonb, FALSE, TRUE, TRUE, 'Hand-spun organic cotton yarn & plush cotton core', '26 cm × 15 cm × 12 cm', '235 g', 'EN71 & BIS Safety Certified', '["Woven olive-chocolate overalls","Signature VARDORA pocket tag","Gentle hand-washable knit"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-crochet-octopus', 'VRD-PLU-006', 'Handmade Crochet Octopus', 'Sensory Curl Tentacle Pal', 'Warm terracotta-coral crochet octopus with curly baby-soothing tentacles that gently mimic cozy comfort — finished with a soft VARDORA fabric tag.', 'stuffed-toys', 'Little People', '0-2 Years', 949.00, 1249.00, 4.90, 108, 34, '/assets/vardora/prod-crochet-octopus.jpg', '["/assets/vardora/prod-crochet-octopus.jpg"]'::jsonb, FALSE, TRUE, TRUE, 'Organic cotton yarn & breathable hypoallergenic fill', '21 cm × 14 cm × 14 cm', '175 g', 'EN71 & BIS Safety Certified', '["Curly sensory grasp tentacles","Lightweight for newborn hands","Non-toxic warm terracotta dye"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-building-blocks', 'VRD-BLK-001', 'Building Blocks', 'Creative Play Set', 'A vibrant 64-piece wooden architectural block set featuring arches, columns, triangles, and painted towers that sharpen balance and spatial thinking.', 'building-blocks', 'LEGO', '3-5 Years', 1199.00, 1599.00, 4.70, 138, 44, '/assets/vardora/prod-building-blocks.png', '["/assets/vardora/prod-building-blocks.png"]'::jsonb, TRUE, FALSE, TRUE, 'Solid kiln-dried beechwood & non-toxic paint', '28 cm × 22 cm × 10 cm (box)', '1.4 kg', 'ASTM F963 & EN71 Certified', '["64 smoothly sanded pieces","Water-based child-safe finishes","Cotton drawstring storage bag"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-royal-castle-bricks', 'VRD-BLK-002', 'Magnetic Castle Tiles', 'Translucent STEM Builder', 'Colorful snap-together magnetic tiles shaped as squares, triangles, arches, and castle turrets that catch golden sunlight during imaginative construction.', 'building-blocks', 'LEGO', '3-5 Years', 1499.00, 1899.00, 4.90, 152, 29, '/assets/vardora/prod-magnetic-tiles.jpg', '["/assets/vardora/prod-magnetic-tiles.jpg"]'::jsonb, FALSE, TRUE, TRUE, 'BPA-free ABS plastic & sealed neodymium magnets', '30 cm × 24 cm × 8 cm', '1.2 kg', 'CPSIA & ASTM Certified', '["Riveted corners for extra safety","Builds 3D castles, domes & towers","Compatible with standard magnetic tiles"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-rc-car', 'VRD-RCC-001', 'Remote Control Car', 'High Speed Vehicle', 'Rugged 4WD monster racer with oversized knobby rubber treads, spring suspension, and responsive 2.4 GHz steering built for indoor and outdoor tracks.', 'remote-control', 'Hot Wheels', '6-8 Years', 1599.00, 1999.00, 4.80, 176, 24, '/assets/vardora/prod-rc-car.png', '["/assets/vardora/prod-rc-car.png"]'::jsonb, TRUE, FALSE, TRUE, 'Shock-resistant ABS shell & rubber tires', '26 cm × 18 cm × 14 cm', '780 g', 'CE, FCC & BIS Certified', '["USB-C rechargeable battery included","Up to 30m interference-free range","Handles carpet, grass & gravel"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-smart-bot', 'VRD-RCC-002', 'Astro Smart Robot', 'Interactive Coding Buddy', 'Friendly glowing robot companion that walks, dances, responds to hand gestures, and introduces early sequencing logic with cheerful LED expressions.', 'remote-control', 'VTech', '6-8 Years', 1799.00, 1999.00, 4.90, 94, 19, '/assets/vardora/promo-robot.png', '["/assets/vardora/promo-robot.png"]'::jsonb, FALSE, TRUE, TRUE, 'Durable satin ABS & soft silicone joints', '22 cm × 14 cm × 11 cm', '620 g', 'EN71 & FCC Certified', '["20-step programmable action sequences","Gentle LED eye expressions","USB rechargeable 60-minute play"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-vardora-rc-jeep', 'VRD-RCC-009', 'VARDORA 4x4 RC Monster Jeep', 'All-Terrain Off-Roader (9+ Years)', 'Heavy-duty matte-black and red VARDORA 4x4 off-road monster jeep featuring oversized knobby rubber tires, independent coil suspension, responsive 2.4 GHz controller, and USB-C fast charging.', 'remote-control', 'Hot Wheels', '9+ Years', 1699.00, 1999.00, 4.90, 114, 28, '/assets/vardora/prod-rc-jeep-9plus.jpg', '["/assets/vardora/prod-rc-jeep-9plus.jpg"]'::jsonb, FALSE, TRUE, TRUE, 'Matte ABS body, metal bumper guard & TPR knobby tires', '31 cm × 20 cm × 17 cm', '1.15 kg', 'CE, FCC & BIS Certified', '["VARDORA branded jeep & 2.4 GHz controller","USB-C charging cable included","Built for grass, gravel & rocky trails"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-wooden-activity-cube', 'VRD-WDN-001', 'Wooden Activity Cube', 'Learning Toy', 'Five-in-one Montessori discovery cube combining a twisting bead maze, spinning gears, xylophone bars, shape sorter, and sliding abacus in warm wood.', 'wooden-toys', 'Fisher-Price', '0-2 Years', 1199.00, 1599.00, 4.60, 141, 31, '/assets/vardora/prod-wooden-cube.png', '["/assets/vardora/prod-wooden-cube.png"]'::jsonb, TRUE, FALSE, TRUE, 'Solid birch plywood & water-based stains', '22 cm × 22 cm × 34 cm', '1.8 kg', 'BPA-Free & CPSIA Certified', '["Removable bead maze flips inside","Builds fine motor control","Rounded splinter-free corners"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-wooden-train-set', 'VRD-WDN-004', 'Timber Express Train', '32-Piece Track Set', 'Classic magnetic wooden locomotive and passenger cars winding across curved tracks, an arched bridge, and miniature pine trees.', 'wooden-toys', 'Little People', '3-5 Years', 1399.00, 1799.00, 4.90, 89, 22, '/assets/vardora/prod-wooden-train.jpg', '["/assets/vardora/prod-wooden-train.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Kiln-dried beechwood & magnetic couplers', '90 cm × 55 cm assembled', '1.75 kg', 'ASTM F963 & EN71 Certified', '["Compatible with major wooden tracks","Includes bridge & miniature trees","Smooth zero-splinter finish"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-rainbow-abacus', 'VRD-WDN-003', 'Wooden Rainbow Stacker', '6-Arch Montessori Toy', 'Six smooth wooden rainbow arches finished in warm caramel, golden ochre, honey cream, sage, and cocoa non-toxic stains for stacking and balance play.', 'wooden-toys', 'Fisher-Price', '0-2 Years', 899.00, 1199.00, 4.90, 118, 35, '/assets/vardora/prod-rainbow-stacker.jpg', '["/assets/vardora/prod-rainbow-stacker.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Solid beechwood & water-based matte stains', '26 cm × 13 cm × 5 cm', '640 g', 'EN71 Non-Toxic Certified', '["VARDORA engraved center arch","Open-ended balancing & sorting","Warm nursery-ready palette"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-shape-sorter-bus', 'VRD-WDN-005', 'Wooden House Sorter', 'Shape Matching Playhouse', 'Heirloom natural wood cottage with geometric roof cutouts and smooth amber, sage, and cocoa wooden blocks that store neatly inside.', 'wooden-toys', 'Little People', '0-2 Years', 799.00, 1099.00, 4.80, 94, 41, '/assets/vardora/prod-house-sorter.jpg', '["/assets/vardora/prod-house-sorter.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Solid birch & non-toxic stained blocks', '19 cm × 16 cm × 20 cm', '690 g', 'BPA-Free & BIS Certified', '["VARDORA engraved doorway","Chunky baby-safe geometric pieces","Builds shape & logic skills"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-wooden-dominos', 'VRD-WDN-010', 'Pull-Along Wooden Puppy', 'Rolling Companion Toy', 'Adorable solid beechwood puppy on smooth rolling wooden wheels with a soft braided cotton cord to encourage early walking adventures.', 'wooden-toys', 'Little People', '0-2 Years', 749.00, 999.00, 4.90, 86, 32, '/assets/vardora/prod-pull-dog.jpg', '["/assets/vardora/prod-pull-dog.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Natural beechwood & braided cotton string', '21 cm × 11 cm × 16 cm', '520 g', 'EN71 Safety Approved', '["VARDORA engraved wooden body","Rounded smooth-glide wheels","Encourages balance & movement"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-rocking-horse', 'VRD-WDN-002', 'Classic Rocking Horse', 'Heirloom Wooden Ride', 'Handcrafted solid beechwood rocking horse featuring smooth curved rockers, a caramel-stained saddle seat, gentle wooden handles, and soft cream yarn mane and tail.', 'wooden-toys', 'Little People', '0-2 Years', 1799.00, 1999.00, 4.90, 78, 14, '/assets/vardora/prod-rocking-horse.jpg', '["/assets/vardora/prod-rocking-horse.jpg"]'::jsonb, FALSE, TRUE, TRUE, 'Solid beechwood & braided cotton yarn', '72 cm × 28 cm × 52 cm', '3.9 kg', 'Anti-tip tested ASTM F963', '["VARDORA engraved rocker rail","Smooth anti-tip curved base","Warm heirloom nursery finish"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-pastel-xylophone', 'VRD-WDN-008', 'Melody Wood Xylophone', '8-Note Musical Bench', 'Warm tuned chime bench resting on a solid beechwood frame with earthy terracotta, amber, sage, and cocoa note bars plus two rounded wooden mallets.', 'wooden-toys', 'VTech', '0-2 Years', 849.00, 1099.00, 4.80, 101, 37, '/assets/vardora/prod-xylophone.jpg', '["/assets/vardora/prod-xylophone.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Beechwood & tuned metal chime bars', '28 cm × 12 cm × 11 cm', '480 g', 'EN71 Lead-Free Certified', '["VARDORA engraved wooden frame","Includes two baby-safe mallets","Pleasant harmonic 8-note scale"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-counting-abacus', 'VRD-WDN-011', 'Heirloom Counting Abacus', 'Montessori Math Frame', 'Upright natural beechwood counting abacus holding six rows of smooth matte beads in warm caramel, golden amber, cream, sage, teal, and cocoa tones.', 'wooden-toys', 'Fisher-Price', '3-5 Years', 949.00, 1249.00, 4.80, 93, 34, '/assets/vardora/prod-abacus.jpg', '["/assets/vardora/prod-abacus.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Solid beechwood & steel bead rods', '26 cm × 21 cm × 7 cm', '640 g', 'EN71 Non-Toxic Certified', '["VARDORA engraved bottom rail","Teaches counting & early math","Wide sturdy tabletop stand"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-tool-bench-caddy', 'VRD-WDN-009', 'Junior Carpenter Tool Box', 'Wooden Fix-It Caddy', 'Portable beechwood tool caddy packed with a wooden mallet, wrench, screwdriver, nuts, bolts, gears, and building strips in warm muted stains.', 'wooden-toys', 'Play-Doh', '3-5 Years', 1299.00, 1699.00, 4.80, 68, 25, '/assets/vardora/prod-toolbox.jpg', '["/assets/vardora/prod-toolbox.jpg"]'::jsonb, FALSE, TRUE, TRUE, 'Hardwood tools & non-toxic wax finish', '26 cm × 15 cm × 16 cm', '980 g', 'CPSIA & BIS Certified', '["VARDORA engraved carry box","Builds wrist dexterity & logic","Zero sharp metal edges"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-wooden-kitchen-mixer', 'VRD-WDN-006', 'Wooden Bakery Mixer Set', 'Pretend Play Baking Kit', 'Charming honey-cream and caramel wooden stand mixer complete with a turned wooden bowl, mini rolling pin, cotton flour sack, and two chocolate-chip wood cookies.', 'wooden-toys', 'Barbie', '3-5 Years', 1499.00, 1899.00, 4.90, 74, 18, '/assets/vardora/prod-bakery-mixer.jpg', '["/assets/vardora/prod-bakery-mixer.jpg"]'::jsonb, FALSE, TRUE, TRUE, 'Rubberwood, cotton flour bag & matte paint', '22 cm × 14 cm × 21 cm', '950 g', 'EN71 Food-Play Safe', '["VARDORA engraved mixer stand","Spinning side crank & dial","Inspires creative kitchen play"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-montessori-balance', 'VRD-WDN-007', 'Curved Wooden Balance Board', 'Montessori Rocker Arch', 'Gracefully curved layered birch bentwood wobble board built to strengthen balance, core posture, and imaginative play as a bridge, tunnel, or cozy lounge.', 'wooden-toys', 'Fisher-Price', '6-8 Years', 1699.00, 1999.00, 4.90, 82, 16, '/assets/vardora/prod-balance-board.jpg', '["/assets/vardora/prod-balance-board.jpg"]'::jsonb, FALSE, TRUE, TRUE, 'Layered bentwood birch plywood', '82 cm × 30 cm × 19 cm', '2.9 kg', 'ASTM Load & Safety Tested', '["VARDORA engraved corner edge","Rounded anti-pinch side curves","Supports active screen-free play"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-kids-art-set', 'VRD-ART-001', 'Kids Art Set', '128 Pieces', 'Complete portable studio briefcase packed with washable markers, oil pastels, colored pencils, watercolors, brushes, and sketching paper.', 'arts-crafts', 'Play-Doh', '6-8 Years', 999.00, 1399.00, 4.70, 159, 46, '/assets/vardora/prod-art-set.png', '["/assets/vardora/prod-art-set.png"]'::jsonb, TRUE, FALSE, TRUE, 'Non-toxic washable pigments & sturdy organizer case', '38 cm × 28 cm × 5 cm', '920 g', 'ASTM D-4236 Non-Toxic Art Certified', '["128 snap-in organized tools","Washable from skin & cotton","Ideal travel art case"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-studio-easel', 'VRD-ART-002', 'Modeling Clay & Paint Kit', 'Sculpt & Color Studio', 'Squishy non-drying modeling dough tubs paired with wooden sculpting rollers, cookie cutters, and creamy washable paints for hands-on creativity.', 'arts-crafts', 'Play-Doh', '3-5 Years', 799.00, 1099.00, 4.80, 103, 34, '/assets/vardora/prod-craft-clay.jpg', '["/assets/vardora/prod-craft-clay.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Food-grade wheat-free dough & birch tools', '27 cm × 19 cm × 9 cm', '850 g', 'EN71 & ASTM D-4236 Certified', '["Vibrant warm terracotta & honey palette","Resealable freshness tubs","Builds finger grip & imagination"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-melody-rattle', 'VRD-BBY-001', 'Baby Silicone Stacker Set', 'Soft Sensory Cups & Teether', 'Ultra-gentle food-grade silicone stacking cups and soothing teether ring in warm earth tones that babies can safely chew, stack, and splash in the bath.', 'baby-toys', 'Fisher-Price', '0-2 Years', 649.00, 899.00, 4.90, 127, 50, '/assets/vardora/prod-baby-stackers.jpg', '["/assets/vardora/prod-baby-stackers.jpg"]'::jsonb, FALSE, TRUE, FALSE, '100% BPA-free LFGB food-grade silicone', '18 cm × 12 cm × 10 cm', '290 g', 'BIS & EN71 Infant Safe', '["Dishwasher & sterilizer safe","Textured edges soothe tender gums","Teaches size ordering & counting"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-puzzle-game', 'VRD-PZL-001', 'Puzzle Game', '1000 Pieces', 'Richly illustrated storybook adventure jigsaw crafted from thick glare-free recycled cardboard with precision-cut interlocking pieces for family nights.', 'puzzles-games', 'VTech', '9+ Years', 899.00, 1299.00, 4.80, 132, 36, '/assets/vardora/prod-puzzle-game.png', '["/assets/vardora/prod-puzzle-game.png"]'::jsonb, TRUE, FALSE, TRUE, 'Heavyweight recycled chipboard & soy inks', '70 cm × 50 cm completed', '710 g', 'EN71 & FSC Paper Certified', '["Includes full-size reference poster","Zero dust precision cut","Frames beautifully when finished"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-wooden-chess-classic', 'VRD-PZL-005', 'Foldable Wood Chess Set', 'Hand-Turned Family Board', 'Heirloom walnut-and-maple folding chess board lined with soft felt inside and filled with smoothly weighted carved wooden pieces for young strategists.', 'puzzles-games', 'LEGO', '9+ Years', 1299.00, 1699.00, 4.90, 84, 21, '/assets/vardora/prod-chess-game.jpg', '["/assets/vardora/prod-chess-game.jpg"]'::jsonb, FALSE, TRUE, FALSE, 'Inlaid walnut & maple hardwood', '35 cm × 35 cm open board', '1.1 kg', 'Non-Toxic Wax Finish EN71', '["Built-in felt-lined piece storage","Brass clasp locks cleanly for travel","Sharpens focus & critical thinking"]'::jsonb);
INSERT INTO products (id, sku, name, short_subtitle, description, category_slug, brand_name, age_group, price, original_price, rating, review_count, stock, image_url, gallery_json, is_best_seller, is_new_arrival, is_on_sale, material, dimensions, weight, safety_cert, highlights_json) VALUES ('prod-trex-explorer', 'VRD-ACT-001', 'Rex Adventure Dinosaur', 'Articulated T-Rex Figure', 'Detailed emerald-and-gold Tyrannosaurus Rex with movable jaw, tail, and legs crafted for roaring prehistoric missions and shelf display.', 'action-figures', 'Nerf', '6-8 Years', 1399.00, 1799.00, 4.80, 108, 27, '/assets/vardora/promo-dinosaur.png', '["/assets/vardora/promo-dinosaur.png"]'::jsonb, FALSE, TRUE, TRUE, 'Hand-painted phthalate-free PVC', '32 cm × 12 cm × 18 cm', '460 g', 'ASTM F963 & EN71 Certified', '["Chomping articulated jaw","Textured lifelike scale detail","Balanced standing tail pose"]'::jsonb);

-- =====================================================================
-- SEED DATA: USERS (0) - Replace password_hash with bcrypt/argon2
-- =====================================================================

-- =====================================================================
-- SEED DATA: ADDRESSES (0)
-- =====================================================================

-- =====================================================================
-- SEED DATA: COUPONS (3)
-- =====================================================================
INSERT INTO coupons (code, type, value, min_order, description, active) VALUES ('TOYS', 'percent', 10.00, 0.00, '10% off your first order', TRUE);
INSERT INTO coupons (code, type, value, min_order, description, active) VALUES ('VARDORA20', 'percent', 20.00, 2999.00, '20% off orders over ₹2,999', TRUE);
INSERT INTO coupons (code, type, value, min_order, description, active) VALUES ('SAVE500', 'fixed', 500.00, 4999.00, '₹500 off orders over ₹4,999', TRUE);

-- =====================================================================
-- SEED DATA: ORDERS & ORDER ITEMS (3)
-- =====================================================================
INSERT INTO orders (id, user_id, customer_name, customer_email, shipping_label, shipping_full_name, shipping_phone, shipping_street, shipping_city, shipping_state, shipping_postal_code, shipping_country, subtotal, discount, coupon_code, shipping_fee, total, payment_method, payment_status, status, tracking_number, estimated_delivery, created_at) VALUES ('VRD-1042', 'demo-customer', 'Maya Patel', 'maya@example.com', 'Home', 'Maya Patel', '+91 98201 55148', '42 Linking Road, Bandra West', 'Mumbai', 'Maharashtra', '400050', 'India', 2498.00, 250.00, 'TOYS', 0.00, 2248.00, 'card', 'Paid', 'Shipped', 'TRK-8820419-VRD', 'Dec 23, 2026', '2026-12-16 10:25:00');
INSERT INTO order_items (order_id, product_id, product_name, image_url, unit_price, quantity) VALUES ('VRD-1042', 'prod-cute-teddy-bear', 'Cute Teddy Bear', '/assets/vardora/prod-teddy-bear.png', 1299.00, 1);
INSERT INTO order_items (order_id, product_id, product_name, image_url, unit_price, quantity) VALUES ('VRD-1042', 'prod-building-blocks', 'Building Blocks', '/assets/vardora/prod-building-blocks.png', 1199.00, 1);
INSERT INTO orders (id, user_id, customer_name, customer_email, shipping_label, shipping_full_name, shipping_phone, shipping_street, shipping_city, shipping_state, shipping_postal_code, shipping_country, subtotal, discount, coupon_code, shipping_fee, total, payment_method, payment_status, status, tracking_number, estimated_delivery, created_at) VALUES ('VRD-1038', 'demo-customer', 'Maya Patel', 'maya@example.com', 'Home', 'Maya Patel', '+91 98201 55148', '42 Linking Road, Bandra West', 'Mumbai', 'Maharashtra', '400050', 'India', 1599.00, 0.00, NULL, 99.00, 1698.00, 'paypal', 'Paid', 'Delivered', 'TRK-8793310-VRD', 'Dec 12, 2026', '2026-12-08 15:40:00');
INSERT INTO order_items (order_id, product_id, product_name, image_url, unit_price, quantity) VALUES ('VRD-1038', 'prod-rc-car', 'Remote Control Car', '/assets/vardora/prod-rc-car.png', 1599.00, 1);
INSERT INTO orders (id, user_id, customer_name, customer_email, shipping_label, shipping_full_name, shipping_phone, shipping_street, shipping_city, shipping_state, shipping_postal_code, shipping_country, subtotal, discount, coupon_code, shipping_fee, total, payment_method, payment_status, status, tracking_number, estimated_delivery, created_at) VALUES ('VRD-1045', 'guest-buyer-1', 'Arjun Sharma', 'arjun.s@example.com', 'Home', 'Arjun Sharma', '+91 98110 77290', '19 Indiranagar 100 Feet Road', 'Bengaluru', 'Karnataka', '560038', 'India', 3198.00, 0.00, NULL, 0.00, 3198.00, 'card', 'Paid', 'Processing', 'TRK-8841205-VRD', 'Dec 27, 2026', '2026-12-20 09:12:00');
INSERT INTO order_items (order_id, product_id, product_name, image_url, unit_price, quantity) VALUES ('VRD-1045', 'prod-smart-bot', 'Astro Smart Robot', '/assets/vardora/promo-robot.png', 1799.00, 1);
INSERT INTO order_items (order_id, product_id, product_name, image_url, unit_price, quantity) VALUES ('VRD-1045', 'prod-trex-explorer', 'Rex Adventure Dinosaur', '/assets/vardora/promo-dinosaur.png', 1399.00, 1);

-- =====================================================================
-- SEED DATA: REVIEWS (5)
-- =====================================================================
INSERT INTO reviews (id, product_id, author, rating, title, comment, review_date, verified) VALUES ('rev-1', 'prod-cute-teddy-bear', 'Priya S.', 5, 'Softest bear we have ever owned', 'Bought this for my daughter’s 2nd birthday and she carries it everywhere. Stitching is super durable even after washing.', '2026-11-18', TRUE);
INSERT INTO reviews (id, product_id, author, rating, title, comment, review_date, verified) VALUES ('rev-2', 'prod-cute-teddy-bear', 'Daniel M.', 5, 'Fast shipping and gorgeous packaging', 'Arrived in two days looking like a boutique gift straight out of the box. Worth every rupee.', '2026-11-04', TRUE);
INSERT INTO reviews (id, product_id, author, rating, title, comment, review_date, verified) VALUES ('rev-3', 'prod-rc-car', 'Arjun K.', 5, 'Handles grass and gravel effortlessly', 'My 7-year-old has barely put the controller down since Saturday. USB-C charging is a huge bonus.', '2026-11-22', TRUE);
INSERT INTO reviews (id, product_id, author, rating, title, comment, review_date, verified) VALUES ('rev-4', 'prod-building-blocks', 'Hannah L.', 5, 'Zero splinters and bright cheerful colors', 'The wooden castle pieces feel substantial and warm in hand. Keeps both kids busy every afternoon.', '2026-10-29', TRUE);
INSERT INTO reviews (id, product_id, author, rating, title, comment, review_date, verified) VALUES ('rev-5', 'prod-kids-art-set', 'Mei T.', 5, 'Everything stays organized', 'Finally an art kit where markers and pastels actually snap back into their spots for travel.', '2026-12-01', TRUE);

COMMIT;
