
const API_URL = "/api";

let allProducts = [];
let cart = [];
let activeCategory = "All";

// LOAD PRODUCTS FROM DATABASE

async function loadProducts() {
    const message = document.getElementById("shopMessage");

    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Could not load products.");
        }

        allProducts = await response.json();

        renderProducts();

        message.textContent = `${allProducts.length} products available`;

    } catch (error) {
        message.textContent =
            "Could not connect to the shop server. Please restart server.py.";
    }
}


// DISPLAY PRODUCTS

function renderProducts() {
    const grid = document.getElementById("productGrid");

    if (!grid) return;

    const search = document
        .getElementById("searchInput")
        .value.trim().toLowerCase();

    const filtered = allProducts.filter(product => {
        const categoryMatch =
            activeCategory === "All" ||
            product.category === activeCategory;

        const searchMatch =
            product.name.toLowerCase().includes(search) ||
            product.description.toLowerCase().includes(search);

        return categoryMatch && searchMatch;
    });

    grid.innerHTML = "";

    if (filtered.length === 0) {
        grid.textContent = "No products found.";
        return;
    }

    filtered.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const imageWrap = document.createElement("div");
        imageWrap.className = "product-image-wrap";

        const image = document.createElement("img");
        image.className = "product-image";
        image.src = product.image_url;
        image.alt = product.name;
        image.loading = "lazy";

        const category = document.createElement("span");
        category.className = "product-category";
        category.textContent = product.category;

        imageWrap.append(image, category);

        const info = document.createElement("div");
        info.className = "product-info";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = product.name;

        const description = document.createElement("p");
        description.textContent = product.description;

        details.append(name, description);

        const price = document.createElement("span");
        price.className = "product-price";
        price.textContent =
            `${product.price.toLocaleString("en-US")} сом`;

        info.append(details, price);

        const addButton = document.createElement("button");
        addButton.className = "add-button";
        addButton.textContent = "ADD TO BAG";

        addButton.addEventListener("click", () => {
            addToCart(product);
        });

        card.append(imageWrap, info, addButton);

        grid.appendChild(card);
    });
}


// ADD PRODUCT TO BAG

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();
}


// UPDATE SHOPPING BAG

function updateCart() {
    const count = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    document.getElementById("cartCount").textContent = count;

    const container = document.getElementById("cartItems");

    container.innerHTML = "";

    if (cart.length === 0) {
        container.textContent = "Your bag is empty.";
    }

    cart.forEach(item => {
        const line = document.createElement("div");
        line.className = "cart-line";

        const label = document.createElement("span");
        label.textContent =
            `${item.name} × ${item.quantity}`;

        const amount = document.createElement("strong");
        amount.textContent =
            `${(item.price * item.quantity).toLocaleString("en-US")} сом`;

        line.append(label, amount);

        container.appendChild(line);
    });

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    document.getElementById("cartTotal").textContent =
        `${total.toLocaleString("en-US")} сом`;
}


// PLACE ORDER

async function placeOrder() {
    const message = document.getElementById("cartMessage");

    const userId = localStorage.getItem("shopUserId");

    if (!userId) {
        message.textContent =
            "Please register before placing an order.";
        return;
    }

    if (cart.length === 0) {
        message.textContent =
            "Your bag is empty. Add a product first.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                user_id: Number(userId),

                items: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity
                }))
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Could not place order."
            );
        }

        // FIXED: SERVER RETURNS order_ids, NOT order_id

        message.textContent =
            `Order placed successfully! Order numbers: ${result.order_ids.join(", ")}`;

        cart = [];

        updateCart();

    } catch (error) {
        message.textContent = error.message;
    }
}


// START WEBSITE

document.addEventListener("DOMContentLoaded", () => {

    if (!document.getElementById("productGrid")) {
        return;
    }

    loadProducts();

    document
        .getElementById("searchInput")
        .addEventListener("input", renderProducts);

    // CATEGORY FILTERS

    document.querySelectorAll(".filter").forEach(button => {

        button.addEventListener("click", () => {

            activeCategory = button.dataset.category;

            document.querySelectorAll(".filter").forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            renderProducts();
        });

    });

    // OPEN CART

    document
        .getElementById("cartButton")
        .addEventListener("click", () => {

            updateCart();

            document.getElementById("cartDialog").showModal();

        });

    // CLOSE CART

    document
        .getElementById("closeCart")
        .addEventListener("click", () => {

            document.getElementById("cartDialog").close();

        });

    // CHECKOUT

    document
        .getElementById("checkoutButton")
        .addEventListener("click", placeOrder);

    // WELCOME MESSAGE

    const savedName = localStorage.getItem("shopUserName");

    if (savedName) {
        document.getElementById("welcomeText").textContent =
            `Hello, ${savedName}`;
    }

    updateCart();

});
