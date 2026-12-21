from pathlib import Path
import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.security import generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
DATABASE = BASE_DIR / "shop.db"

app = Flask(__name__)
CORS(app)


def get_db():
    """Open a database connection and return rows as dictionaries."""
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    """Create the tables and insert the sample products if needed."""
    connection = get_db()
    schema = (BASE_DIR / "database.sql").read_text(encoding="utf-8")
    connection.executescript(schema)
    connection.commit()
    connection.close()


@app.get("/api/products")
def get_products():
    connection = get_db()
    products = connection.execute(
        "SELECT id, name, description, price, category, image_url FROM products ORDER BY id"
    ).fetchall()
    connection.close()
    return jsonify([dict(product) for product in products])


@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    if len(name) < 2 or "@" not in email or len(password) < 6:
        return jsonify({"error": "Enter a name, valid email and password of at least 6 characters."}), 400

    connection = get_db()
    try:
        cursor = connection.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
            (name, email, generate_password_hash(password))
        )
        connection.commit()
        return jsonify({"user_id": cursor.lastrowid, "name": name}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "This email is already registered."}), 409
    finally:
        connection.close()


@app.post("/api/orders")
def create_order():
    data = request.get_json(silent=True) or {}
    user_id = data.get("user_id")
    items = data.get("items", [])
    if not user_id or not isinstance(items, list) or not items:
        return jsonify({"error": "A registered user and at least one product are required."}), 400

    connection = get_db()
    user = connection.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone()
    if user is None:
        connection.close()
        return jsonify({"error": "User not found. Please register again."}), 404

    try:
        order_ids = []
        for item in items:
            product_id = item.get("product_id")
            quantity = item.get("quantity", 1)
            if not isinstance(quantity, int) or quantity < 1 or quantity > 20:
                raise ValueError("Quantity must be between 1 and 20.")
            product = connection.execute("SELECT id FROM products WHERE id = ?", (product_id,)).fetchone()
            if product is None:
                raise ValueError("A selected product does not exist.")
            cursor = connection.execute(
                "INSERT INTO orders (user_id, product_id, quantity) VALUES (?, ?, ?)",
                (user_id, product_id, quantity)
            )
            order_ids.append(cursor.lastrowid)
        connection.commit()
        return jsonify({"order_ids": order_ids}), 201
    except (ValueError, TypeError) as error:
        connection.rollback()
        return jsonify({"error": str(error)}), 400
    finally:
        connection.close()


@app.get("/api/orders/<int:user_id>")
def get_user_orders(user_id):
    connection = get_db()
    rows = connection.execute("""
        SELECT orders.id AS order_id, products.name AS product_name,
               orders.quantity, products.price
        FROM orders
        JOIN products ON orders.product_id = products.id
        WHERE orders.user_id = ?
        ORDER BY orders.id DESC
    """, (user_id,)).fetchall()
    connection.close()
    return jsonify([dict(row) for row in rows])


if __name__ == "__main__":
    initialize_database()
    print("Style Corner server is running at http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
