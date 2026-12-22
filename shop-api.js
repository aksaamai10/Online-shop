const API_URL = "http://127.0.0.1:5000/api";
let allProducts = [];
let cart = [];
let activeCategory = "All";

async function loadProducts() {
  const message = document.getElementById("shopMessage");
  try {
    const response = await fetch(`${API_URL}/products`);
    if (!response.ok) throw new Error("Could not load products");
    allProducts = await response.json();
    renderProducts();
    message.textContent = `${allProducts.length} products available`;
  } catch (error) {
    message.textContent = "The shop server is not running. Start it with: python server.py";
  }
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;
  const search = document.getElementById("searchInput").value.trim().toLowerCase();
  const filtered = allProducts.filter(product =>
    (activeCategory === "All" || product.category === activeCategory) &&
    (product.name.toLowerCase().includes(search) || product.description.toLowerCase().includes(search))
  );
  grid.innerHTML = "";
  if (filtered.length === 0) {
    grid.innerHTML = '<p class="empty-cart">No products match your search.</p>';
    return;
  }
  filtered.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    const image = document.createElement("img");
    image.className = "product-image";
    image.src = product.image_url;
    image.alt = product.name;
    image.loading = "lazy";
    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image-wrap";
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
    price.textContent = `${product.price.toLocaleString("en-US")} сом`;
    info.append(details, price);
    const add = document.createElement("button");
    add.className = "add-button";
    add.textContent = "ADD TO BAG";
    add.addEventListener("click", () => addToCart(product));
    card.append(imageWrap, info, add);
    grid.append(card);
  });
}

function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  updateCart();
}

function updateCart() {
  document.getElementById("cartCount").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  const container = document.getElementById("cartItems");
  if (!container) return;
  container.innerHTML = "";
  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-cart">Your bag is empty.</p>';
  }
  cart.forEach(item => {
    const line = document.createElement("div");
    line.className = "cart-line";
    const label = document.createElement("span");
    label.textContent = `${item.name} × ${item.quantity}`;
    const amount = document.createElement("strong");
    amount.textContent = `${(item.price * item.quantity).toLocaleString("en-US")} сом`;
    line.append(label, amount);
    container.append(line);
  });
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cartTotal").textContent = `${total.toLocaleString("en-US")} сом`;
}

async function placeOrder() {
  const message = document.getElementById("cartMessage");
  const userId = localStorage.getItem("shopUserId");
  if (!userId) {
    message.textContent = "Please register first, then return to place your order.";
    return;
  }
  if (cart.length === 0) {
    message.textContent = "Add a product to your bag first.";
    return;
  }
  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: Number(userId), items: cart.map(item => ({ product_id: item.id, quantity: item.quantity })) })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Order could not be placed");
    message.textContent = `Order #${result.order_id} placed successfully!`;
    cart = [];
    updateCart();
  } catch (error) {
    message.textContent = error.message;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("productGrid")) {
    loadProducts();
    document.getElementById("searchInput").addEventListener("input", renderProducts);
    document.querySelectorAll(".filter").forEach(button => {
      button.addEventListener("click", () => {
        activeCategory = button.dataset.category;
        document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
        button.classList.add("active");
        renderProducts();
      });
    });
    document.getElementById("cartButton").addEventListener("click", () => {
      updateCart();
      document.getElementById("cartDialog").showModal();
    });
    document.getElementById("closeCart").addEventListener("click", () => document.getElementById("cartDialog").close());
    document.getElementById("checkoutButton").addEventListener("click", placeOrder);
    const savedName = localStorage.getItem("shopUserName");
    if (savedName) document.getElementById("welcomeText").textContent = `Hello, ${savedName}`;
    updateCart();
  }
});