# Style Corner – My Online Shop

**Student name:** Zhumasheva Aksaamai

**My shop sells:** Bags, jewellery and everyday accessories.

---

## 1. My files

| File | Part | What it does |
|---|---|---|
| index.html | Frontend | Displays the homepage, six products, search, categories and shopping bag. |
| css/style.css | Frontend | Controls the design, colours, layout and responsive styling. |
| js/shop-api.js | Frontend | Loads products from the backend, filters products, manages the shopping bag and sends orders. |
| register.html | Frontend | Contains the customer registration form and JavaScript registration logic. |
| server.py | Backend | Runs the Flask server, processes requests and communicates with the database. |
| database.sql | Database | Creates three tables and inserts six products. |
| shop.db | Database | Stores products, registered users and orders. |
| database.dbml | Database Diagram | Contains the code for creating the database diagram. |
| images/diagram.png | System Diagram | Shows how the frontend, backend and database communicate. |
| images/database.png | Database Diagram | Shows the three database tables and their relationships. |

---

## 2. Diagram

Screenshot: `diagram.png`

### My diagram in words

The frontend is the part of my shop that customers see and use. It includes HTML, CSS and JavaScript. Customers can browse products, search by name, filter categories, register and add products to their shopping bag.

The frontend sends HTTP requests to the backend using JavaScript fetch().

The backend is written in Python using Flask. It receives requests, processes customer registration, retrieves products and creates orders.

The database is SQLite. It stores product information, customer accounts and orders.

The database returns information to the backend, and the backend sends JSON responses to the frontend.

The three parts work together to make my online shop function.

picture: 

[Online-shop](images/database.png)
---

## 3. Database

My database uses SQLite and contains three tables: products, users and orders.

### Products table

Stores information about the six products in my shop.

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| name | TEXT |
| description | TEXT |
| price | INTEGER |
| category | TEXT |
| image_url | TEXT |

### Users table

Stores registered customer information.

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| name | TEXT |
| email | TEXT UNIQUE |
| password_hash | TEXT |
| created_at | TEXT |

### Orders table

Stores customer purchases.

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| user_id | INTEGER FOREIGN KEY |
| product_id | INTEGER FOREIGN KEY |
| quantity | INTEGER |
| created_at | TEXT |

picture: [Online-shop](images/database.png)

### Database questions

**1. What does each table store?**

The products table stores information about the six products, including their names, descriptions, prices, categories and image URLs.

The users table stores registered customer information, including their names, email addresses and password hashes.

The orders table stores customer purchases, including the user ID, product ID, quantity and order date.

**2. What is a primary key? Example from your tables.**

A primary key is a unique value that identifies each row in a database table.

For example, products.id is the primary key of the products table. Every product has its own unique ID. The users.id and orders.id columns are also primary keys.

**3. How does the table orders connect users and products?**

The orders table connects customers and products using two foreign keys.

The user_id column references users.id, which identifies the customer who made the order.

The product_id column references products.id, which identifies the purchased product.

The quantity column shows how many units of the product the customer ordered.

---

## 4. SQL queries

**1. Show all products**

```sql
SELECT * FROM products;
```

**2. Show products cheaper than 1000 som**

```sql
SELECT * FROM products
WHERE price < 1000;
```

**3. Show products from cheapest to most expensive**

```sql
SELECT * FROM products
ORDER BY price ASC;
```

**4. Add a new user**

```sql
INSERT INTO users
(name, email, password_hash)
VALUES
('Aida', 'aida@example.com', 'example_hash');
```

**5. Show all orders of user 1 with product names**

```sql
SELECT
    orders.id,
    products.name,
    orders.quantity
FROM orders
JOIN products
ON orders.product_id = products.id
WHERE orders.user_id = 1;
```

The registration system uses password hashing in Python. It does not store the original password as plain text.

---

## 5. In my words

**1. What does the frontend of my shop do?**

The frontend is the visual part of my online shop. It displays six products with real product photos, names, descriptions and prices in som. Customers can search for products, filter them by category and add products to their shopping bag.

The website has three main categories: Bags, Jewellery and Accessories. Customers can also open the registration page and create an account.

**2. What does the backend of my shop do?**

The backend is the Python server that works behind the website. It uses Flask to receive requests from the frontend.

It loads products from the database, processes customer registration, hashes passwords and saves customer orders.

**3. Why does my shop need a database?**

My shop needs a database to store and organise information about products, customers and orders.

The database keeps information even after the browser is closed. It also allows the backend to retrieve product information and save customer purchases.

**4. What happens when a user clicks Register? Write the steps.**

1. The user opens register.html.
2. The user enters their full name, email address and password.
3. JavaScript collects the information from the registration form.
4. JavaScript sends the information to the backend using fetch().
5. The Python server checks the information.
6. The password is converted into a secure hash.
7. The new customer is saved in the users table.
8. The backend sends a response to the frontend.
9. The website displays a registration success message.
10. The user's ID and name are saved in the browser's local storage.

**5. What was the most difficult part? How did you solve it?**

The most difficult part was connecting the frontend, backend and database.

I solved this by using JavaScript fetch() to send requests to the Python Flask server. The server uses SQL queries to retrieve products, register customers and save orders in the SQLite database.

I also had to make sure that the information returned by the backend matched the JavaScript code.

---

## How to run my project

1. Install Python 3.
2. Open the project folder in VS Code.
3. Open the terminal.
4. Install the required packages:

```bash
pip install -r requirements.txt
```

5. Start the Python server:

```bash
python server.py
```

6. Open index.html in your browser.

The backend runs at:

`http://127.0.0.1:5000`

The server automatically creates shop.db and inserts the six sample products when it starts for the first time.

An internet connection is required to display the product photos hosted by Unsplash.

---

## Extra feature

My extra feature is product search and category filtering.

Customers can search for products by name or description. They can also filter products by category, such as Bags, Jewellery and Accessories.

The shopping bag also calculates the total price automatically.

---

## GitHub commits

The project should contain at least five commits with clear messages.

Suggested commit messages:

1. `Create Style Corner homepage`
2. `Add responsive CSS styling`
3. `Create SQLite database and product API`
4. `Add customer registration functionality`
5. `Implement shopping bag and order system`
6. `Complete README and database diagrams`

All commits must be created in my own GitHub repository.
