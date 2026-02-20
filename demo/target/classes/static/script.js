// ===============================
// SESSION CHECK
// ===============================

function getLoggedInUser() {
    return sessionStorage.getItem("username");
}

function requireLogin() {
    const username = getLoggedInUser();
    if (!username) {
        window.location.href = "login.html";
        return false;
    }
    return true;
}

function logout() {
    sessionStorage.removeItem("username");
    window.location.href = "login.html";
}

// ===============================
// LOGIN
// ===============================

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            fetch("/api/users/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: document.getElementById("username").value,
                    password: document.getElementById("password").value
                })
            })
            .then(res => {
                if (!res.ok) throw new Error("Invalid credentials");
                return res.json();
            })
            .then(user => {
                sessionStorage.setItem("username", user.username);
                window.location.href = "index.html";
            })
            .catch(err => alert(err.message));
        });
    }
});

// ===============================
// REGISTER
// ===============================

function registerUser(event) {
    event.preventDefault();

    fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: document.getElementById("username").value,
            password: document.getElementById("password").value
        })
    })
    .then(res => {
        if (!res.ok) throw new Error("Registration failed");
        return res.json();
    })
    .then(() => {
        alert("Registered successfully!");
        window.location.href = "login.html";
    })
    .catch(err => alert(err.message));
}

// ===============================
// LOAD PRODUCTS
// ===============================

function loadProducts() {

    if (!requireLogin()) return;

    fetch("/api/products")
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById("products");
        if (!container) return;

        container.innerHTML = "";

        data.forEach(product => {
            container.innerHTML += `
                <div class="col-md-4 mb-4">
                    <div class="card shadow-sm">
                        <div class="card-body text-center">
                            <h5 class="card-title">${product.name}</h5>
                            <p class="card-text">${product.description}</p>
                            <h6 class="text-success">₹ ${product.price}</h6>
                            <button class="btn btn-success mt-2"
                                onclick="addToCart(${product.id})">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
    })
    .catch(() => alert("Failed to load products"));
}

// ===============================
// ADD TO CART
// ===============================

function addToCart(productId) {

    const username = getLoggedInUser();
    if (!username) return;

    fetch(`/api/cart/add?username=${username}&productId=${productId}&quantity=1`, {
        method: "POST"
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to add to cart");
        return res.json();
    })
    .then(() => alert("Added to cart!"))
    .catch(err => alert(err.message));
}

// ===============================
// LOAD CART
// ===============================

function loadCart() {

    if (!requireLogin()) return;

    const username = getLoggedInUser();

    fetch(`/api/cart/${username}`)
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById("cart");
        if (!container) return;

        container.innerHTML = "";

        if (data.length === 0) {
            container.innerHTML = `
                <li class="list-group-item text-center">
                    Your cart is empty
                </li>
            `;
            return;
        }

        data.forEach(item => {
            container.innerHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    ${item.product.name}
                    <span class="badge bg-primary rounded-pill">
                        Qty: ${item.quantity}
                    </span>
                </li>
            `;
        });
    })
    .catch(() => alert("Failed to load cart"));
}

// ===============================
// ADMIN - ADD PRODUCT
// ===============================

function addProduct(event) {
    event.preventDefault();

    fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            description: document.getElementById("desc").value,
            price: document.getElementById("price").value
        })
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to add product");
        return res.json();
    })
    .then(() => {
        alert("Product Added!");
        document.getElementById("name").value = "";
        document.getElementById("desc").value = "";
        document.getElementById("price").value = "";
    })
    .catch(err => alert(err.message));
}
