-- Style Corner database: exactly three main tables
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    category TEXT NOT NULL,
    image_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Each row represents one product line in a customer's order.
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT OR IGNORE INTO products (id, name, description, price, category, image_url) VALUES
(1, 'Everyday Tote', 'A roomy bag for everyday essentials.', 1450, 'Bags', 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85'),
(2, 'Minimal Shoulder Bag', 'A clean, versatile shoulder bag.', 2200, 'Bags', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85'),
(3, 'Golden Hoop Earrings', 'Simple hoops for an easy polished look.', 650, 'Jewellery', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'),
(4, 'Layered Necklace', 'A delicate layered necklace design.', 890, 'Jewellery', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85'),
(5, 'Classic Sunglasses', 'A timeless frame for sunny days.', 1100, 'Accessories', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=85'),
(6, 'Soft Hair Clip Set', 'Everyday clips in neutral colours.', 420, 'Accessories', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85');

-- Required SQL queries:
-- 1. SELECT * FROM products;
-- 2. SELECT * FROM products WHERE price < 1000;
-- 3. SELECT * FROM products ORDER BY price ASC;
-- 4. SELECT orders.id, products.name, orders.quantity
--    FROM orders JOIN products ON orders.product_id = products.id
--    WHERE orders.user_id = 1;
