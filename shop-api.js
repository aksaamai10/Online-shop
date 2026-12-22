
const API_URL = "/api";

let allProducts = [];
let cart = [];
let activeCategory = "All";

// LOAD PRODUCTS FROM DATABASE

async function loadProducts() {
    const message = document.getElementById("shopMessage");

    try {
        message.textContent = "Loading products...";

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Could not load products.");
        }

        allProducts = await response.json();

        renderProducts();

        message.textContent =
            `${allProducts.length} products available`;

    } catch (error) {
        message.textContent =
            "Could not connect to the shop server. Please try again later.";

        console.error("Products error:", error);
    }
}


// DISPLAY PRODUCTS

function renderProducts() {
    const grid = document.getElementById("productGrid");
    const searchInput = document.getElementById("searchInput");

    if (!grid || !searchInput) return;

    const search = searchInput.value.trim().toLowerCase();

    const filtered = allProducts.filter(product => {
        const categoryMatch =
            activeCategory === "All" ||
            product.category === activeCategory;

        const searchMatch =
            (product.name || "").toLowerCase().includes(search) ||
            (product.description || "").toLowerCase().includes(search);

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
        image.src = product.image_url || "";
        image.alt = product.name || "Product";
        image.loading = "lazy";

        image.onerror = () => {
            image.alt = "Image unavailable";
        };

        const category = document.createElement("span");
        category.className = "product-category";
        category.textContent = product.category || "";

        imageWrap.append(image, category);

        const info = document.createElement("div");
        info.className = "product-info";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = product.name || "Unnamed product";

        const description = document.createElement("p");
        description.textContent = product.description || "";

        details.append(name, description);

        const price = document.createElement("span");
        price.className = "product-price";

        price.textContent =
            `${Number(product.price).toLocaleString("en-US")} сом`;

        info.append(details, price);

        const addButton = document.createElement("button");
        addButton.className = "add-button";
        addButton.type = "button";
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
    const countElement = document.getElementById("cartCount");
    const container = document.getElementById("cartItems");
    const totalElement = document.getElementById("cartTotal");

    if (!countElement || !container || !totalElement) return;

    const count = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    countElement.textContent = count;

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
            `${(Number(item.price) * item.quantity).toLocaleString("en-US")} сом`;

        line.append(label, amount);

        container.appendChild(line);
    });

    const total = cart.reduce(
        (sum, item) =>
            sum + Number(item.price) * item.quantity,
        0
    );

    totalElement.textContent =
        `${total.toLocaleString("en-US")} сом`;
}


// PLACE ORDER

async function placeOrder() {
    const message = document.getElementById("cartMessage");
    const checkoutButton = document.getElementById("checkoutButton");

    if (!message || !checkoutButton) return;

    const userId = Number(localStorage.getItem("shopUserId"));

    if (!Number.isInteger(userId) || userId <= 0) {
        message.textContent =
            "Please register or log in before placing an order.";
        return;
    }

    if (cart.length === 0) {
        message.textContent =
            "Your bag is empty. Add a product first.";
        return;
    }

    checkoutButton.disabled = true;
    checkoutButton.textContent = "PROCESSING...";

    message.textContent = "Please wait...";

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                user_id: userId,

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

        const orderNumbers = Array.isArray(result.order_ids)
            ? result.order_ids.join(", ")
            : "confirmed";

        message.textContent =
            `Order placed successfully! Order numbers: ${orderNumbers}`;

        cart = [];

        updateCart();

    } catch (error) {
        message.textContent = error.message;

        console.error("Order error:", error);

    } finally {
        checkoutButton.disabled = false;
        checkoutButton.textContent = "PLACE ORDER";
    }
}


// START WEBSITE

document.addEventListener("DOMContentLoaded", () => {

    const productGrid = document.getElementById("productGrid");

    if (!productGrid) return;

    // LOAD PRODUCTS

    loadProducts();

    // SEARCH

    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", renderProducts);
    }

    // CATEGORY FILTERS

    document.querySelectorAll(".filter").forEach(button => {

        button.addEventListener("click", () => {

            activeCategory = button.dataset.category || "All";

            document.querySelectorAll(".filter").forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            renderProducts();
        });

    });

    // OPEN CART

    const cartButton = document.getElementById("cartButton");

    if (cartButton) {
        cartButton.addEventListener("click", () => {

            updateCart();

            const dialog = document.getElementById("cartDialog");

            if (dialog) {
                dialog.showModal();
            }

        });
    }

    // CLOSE CART

    const closeCart = document.getElementById("closeCart");

    if (closeCart) {
        closeCart.addEventListener("click", () => {

            const dialog = document.getElementById("cartDialog");

            if (dialog) {
                dialog.close();
            }

        });
    }

    // CHECKOUT

    const checkoutButton = document.getElementById("checkoutButton");

    if (checkoutButton) {
        checkoutButton.addEventListener("click", placeOrder);
    }

    // WELCOME MESSAGE

    const savedName = localStorage.getItem("shopUserName");
    const welcomeText = document.getElementById("welcomeText");

    if (savedName && welcomeText) {
        welcomeText.textContent = `Hello, ${savedName}`;
    }

    // INITIAL CART

    updateCart();

});
