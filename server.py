
from pathlib import Path
import os
import sqlite3

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash

# BASIC SETTINGS

BASE_DIR = Path(__file__).resolve().parent
DATABASE = Path(
    os.environ.get("DATABASE_PATH", str(BASE_DIR / "shop.db"))
)

app = Flask(__name__)
CORS(app)


# DATABASE CONNECTION

def get_db():
    connection = sqlite3.connect(DATABASE, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database():
    schema_path = BASE_DIR / "database.sql"

    if not schema_path.exists():
        raise FileNotFoundError("database.sql was not found.")

    DATABASE.parent.mkdir(parents=True, exist_ok=True)

    connection = get_db()

    try:
        schema = schema_path.read_text(encoding="utf-8")
        connection.executescript(schema)
        connection.commit()
    finally:
        connection.close()


# FRONTEND PAGES

@app.get("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/index.html")
def index_page():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/register.html")
def register_page():
    return send_from_directory(BASE_DIR, "register.html")


@app.get("/shop-api.js")
def javascript_file():
    return send_from_directory(BASE_DIR, "shop-api.js")


@app.get("/style.css")
def css_file():
    return send_from_directory(BASE_DIR, "style.css")


# HEALTH CHECK

@app.get("/api/health")
def health_check():
    connection = get_db()

    try:
        connection.execute("SELECT 1")

        return jsonify({
            "status": "ok",
            "message": "Style Corner server is running!"
        })
    except sqlite3.Error:
        return jsonify({
            "error": "Database connection failed."
        }), 500
    finally:
        connection.close()


# GET ALL PRODUCTS

@app.get("/api/products")
def get_products():
    connection = get_db()

    try:
        products = connection.execute(
            """
            SELECT id, name, description, price, category, image_url
            FROM products
            ORDER BY id
            """
        ).fetchall()

        return jsonify([dict(product) for product in products])

    except sqlite3.Error:
        return jsonify({
            "error": "Could not load products."
        }), 500

    finally:
        connection.close()


# REGISTER USER

@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")

    if (
        len(name) < 2
        or "@" not in email
        or not isinstance(password, str)
        or len(password) < 6
    ):
        return jsonify({
            "error": "Enter a valid name, email and password of at least 6 characters."
        }), 400

    connection = get_db()

    try:
        password_hash = generate_password_hash(password)

        cursor = connection.execute(
            """
            INSERT INTO users (name, email, password_hash)
            VALUES (?, ?, ?)
            """,
            (name, email, password_hash)
        )

        connection.commit()

        return jsonify({
            "user_id": cursor.lastrowid,
            "name": name,
            "message": "Registration successful!"
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "error": "This email is already registered."
        }), 409

    except sqlite3.Error:
        connection.rollback()

        return jsonify({
            "error": "Registration failed. Please try again."
        }), 500

    finally:
        connection.close()


# CREATE ORDER

@app.post("/api/orders")
def create_order():
    data = request.get_json(silent=True) or {}

    user_id = data.get("user_id")
    items = data.get("items", [])

    if not isinstance(user_id, int) or isinstance(user_id, bool):
        return jsonify({
            "error": "Please register first."
        }), 400

    if not isinstance(items, list) or not items:
        return jsonify({
            "error": "Your bag is empty."
        }), 400

    connection = get_db()

    try:
        user = connection.execute(
            "SELECT id FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        if user is None:
            return jsonify({
                "error": "User not found. Please register again."
            }), 404

        order_ids = []

        for item in items:

            if not isinstance(item, dict):
                raise ValueError("Invalid order item.")

            product_id = item.get("product_id")
            quantity = item.get("quantity", 1)

            if (
                not isinstance(product_id, int)
                or isinstance(product_id, bool)
                or not isinstance(quantity, int)
                or isinstance(quantity, bool)
                or quantity < 1
                or quantity > 20
            ):
                raise ValueError("Invalid product or quantity.")

            product = connection.execute(
                "SELECT id FROM products WHERE id = ?",
                (product_id,)
            ).fetchone()

            if product is None:
                raise ValueError("Product not found.")

            cursor = connection.execute(
                """
                INSERT INTO orders (user_id, product_id, quantity)
                VALUES (?, ?, ?)
                """,
                (user_id, product_id, quantity)
            )

            order_ids.append(cursor.lastrowid)

        connection.commit()

        return jsonify({
            "order_ids": order_ids,
            "message": "Order placed successfully!"
        }), 201

    except (ValueError, TypeError) as error:
        connection.rollback()

        return jsonify({
            "error": str(error)
        }), 400

    except sqlite3.Error:
        connection.rollback()

        return jsonify({
            "error": "Could not save your order."
        }), 500

    finally:
        connection.close()


# GET USER ORDERS

@app.get("/api/orders/<int:user_id>")
def get_user_orders(user_id):
    connection = get_db()

    try:
        orders = connection.execute(
            """
            SELECT
                orders.id AS order_id,
                products.name AS product_name,
                orders.quantity,
                products.price
            FROM orders
            JOIN products
                ON orders.product_id = products.id
            WHERE orders.user_id = ?
            ORDER BY orders.id DESC
            """,
            (user_id,)
        ).fetchall()

        return jsonify([dict(order) for order in orders])

    except sqlite3.Error:
        return jsonify({
            "error": "Could not load orders."
        }), 500

    finally:
        connection.close()


# START SERVER

if __name__ == "__main__":

    initialize_database()

    port = int(os.environ.get("PORT", 5000))

    print("Style Corner is running!")

    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )
