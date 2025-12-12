    
    function getCart() {
    return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

    function validateForm() {
        const payment = document.getElementById("payment-method").value;
        const orderType = document.getElementById("order-type").value;

        const cardNumber = document.getElementById("card-number").value.trim();
        const cvv = document.getElementById("cvv").value.trim();

        const fullname = document.getElementById("fullname").value.trim();
        const address = document.getElementById("address").value.trim();
        const city = document.getElementById("city").value.trim();
        const zip = document.getElementById("zip").value.trim();

        if (payment === "card" && (cardNumber === "" || cvv === "")) {
            return false;
        }

        if (orderType === "delivery" &&
            (fullname === "" || address === "" || city === "" || zip === "")) {
            return false;
        }

        return true;
    }

    document.getElementById("complete-order").addEventListener("click", () => {
        if (!validateForm()) {
            alert("Please fill out all required fields.");
            return;
        }

        const orderDetails = {
            items: cart,
            orderType: document.getElementById("order-type").value,
            fullname: document.getElementById("fullname").value,
            address: document.getElementById("address").value,
            city: document.getElementById("city").value,
            zip: document.getElementById("zip").value
        };

        localStorage.setItem("lastOrder", JSON.stringify(orderDetails));

        window.location.href = "receipt.html";
    });

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Display checkout items
function loadCheckout() {
    const list = document.getElementById("checkout-items");
    const totalEl = document.getElementById("checkout-total");

    list.innerHTML = "";
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.qty;

        const row = document.createElement("div");
        row.classList.add("checkout-row");
        row.innerHTML = `
            <span>${item.name} × ${item.qty}</span>
            <span>$${(item.price * item.qty).toFixed(2)}</span>
        `;
        list.appendChild(row);
    });

    totalEl.textContent = "$" + total.toFixed(2);
}

// Form validation + continue
function processOrder() {
    const name = document.getElementById("cust-name").value.trim();
    const email = document.getElementById("cust-email").value.trim();
    const address = document.getElementById("cust-address").value.trim();

    if (!name || !email || !address) {
        alert("❌ All fields are required.");
        return;
    }

    // Save user info for receipt
    localStorage.setItem("customerInfo", JSON.stringify({ name, email, address }));

    window.location.href = "receipt.html";
}

document.getElementById("checkout-btn").addEventListener("click", processOrder);

loadCheckout();



