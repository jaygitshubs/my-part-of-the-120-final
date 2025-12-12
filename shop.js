document.addEventListener("DOMContentLoaded", () => {

    function getCart() {
        return JSON.parse(localStorage.getItem("cart") || "[]");
    }

    function saveCart(cart) {
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    const modal = document.getElementById('modal');
    const modalImg = document.getElementById('modal-img');
    const modalDesc = document.getElementById("modal-desc");
    const closeModal = document.getElementById('close-modal');

    document.querySelectorAll(".view-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            modalImg.src = btn.dataset.img;
            modalDesc.textContent = btn.dataset.desc || "No Description avaliable";
            if (modal) modal.style.display = "flex";
        });
    });

    if (closeModal) closeModal.addEventListener('click', () => {
        if (modal) modal.style.display = 'none';
        if (modalImg) modalImg.src = "";
        if (modalDesc) modalDesc.textContent = "";
    });

    if (modal) modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
            if (modalImg) modalImg.src = "";
            if (modalDesc) modalDesc.textContent = "";
        }
    });

    const cartModal = document.getElementById("cart-modal");
    const openCart = document.getElementById("open-cart");
    const closeCart = document.getElementById("close-cart");

    if (openCart) openCart.addEventListener("click", () => {
        updateCartUI();
        if (cartModal) cartModal.style.display = "flex";
    });

    if (closeCart) closeCart.addEventListener("click", () =>
        cartModal && (cartModal.style.display = "none")
    );

    let cart = {};
    getCart().forEach(item => {
        if (item && item.name) {
            cart[item.name] = { qty: item.qty || 1, price: item.price || 0, img: item.img || "" };
        }
    });

    document.querySelectorAll(".cart-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const item = btn.closest('.item');
            if (!item) return;
            const nameEl = item.querySelector('h3');
            const priceEl = item.querySelector('.price');
            const imgEl = item.querySelector('.item-img');
            const qtyValueEl = item.querySelector('.qty-value');
            if (!nameEl || !priceEl) return;
            const name = nameEl.innerText;
            const price = parseFloat(priceEl.dataset.price) || 0;
            const img = imgEl ? imgEl.src : "";
            let qtyToAdd = 1;
            if (qtyValueEl) {
                const parsed = parseInt(qtyValueEl.textContent, 10);
                qtyToAdd = isNaN(parsed) ? 1 : parsed;
            }

            if (!cart[name]) {
                cart[name] = { qty: Math.min(Math.max(qtyToAdd, 1), 7), price, img };
            } else {
                let newQty = cart[name].qty + qtyToAdd;
                if (newQty > 7) newQty = 7;
                cart[name].qty = newQty;
            }

            saveCart(Object.keys(cart).map(n => ({
                name: n,
                price: cart[n].price,
                qty: cart[n].qty,
                img: cart[n].img
            })));

            updateCartUI();
            updateCartBubble();
            if (qtyValueEl) qtyValueEl.textContent = "1";
            alert("Added to cart!");
        });
    });

    document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.item');
            if (!item) return;
            const valueEl = item.querySelector('.qty-value');
            if (!valueEl) return;
            let val = parseInt(valueEl.textContent || "1", 10);
            if (isNaN(val)) val = 1;
            if (val > 1) valueEl.textContent = String(val - 1);
        });
    });

    document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.item');
            if (!item) return;
            const valueEl = item.querySelector('.qty-value');
            if (!valueEl) return;
            let val = parseInt(valueEl.textContent || "1", 10);
            if (isNaN(val)) val = 1;
            if (val < 7) valueEl.textContent = String(val + 1);
        });
    });

    function updateCartUI() {
        let total = 0;

        Object.values(cart).forEach(item => {
            total += item.price * item.qty;
        });

        const totalElement = document.getElementById("cart-total");
        if (totalElement) totalElement.textContent = `Total: $${total.toFixed(2)}`;

        const cartList = document.getElementById("cart-items");
        if (!cartList) return;
        cartList.innerHTML = "";

        Object.keys(cart).forEach(itemName => {
            const li = document.createElement("li");
            const item = cart[itemName];

            li.innerHTML = `
                <strong>${itemName}</strong>
                <span>Qty: ${item.qty}</span>
                <span>$${(item.price * item.qty).toFixed(2)}</span>
                <button class="remove-btn">Remove</button>
            `;

            const removeBtn = li.querySelector(".remove-btn");
            if (removeBtn) {
                removeBtn.addEventListener("click", () => {
                    delete cart[itemName];

                    saveCart(Object.keys(cart).map(n => ({
                        name: n,
                        price: cart[n].price,
                        qty: cart[n].qty,
                        img: cart[n].img
                    })));

                    updateCartUI();
                    updateCartBubble();
                });
            }

            cartList.appendChild(li);
        });
    }

    const checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn) checkoutBtn.addEventListener("click", () => {
        const cartArray = Object.keys(cart).map(name => ({
            name,
            price: cart[name].price,
            qty: cart[name].qty,
            img: cart[name].img
        }));

        localStorage.setItem("cart", JSON.stringify(cartArray));
        window.location.href = "checkout.html";
    });

    const cartBubble = document.createElement("div");
    cartBubble.id = "cart-bubble";
    document.body.appendChild(cartBubble);

    function updateCartBubble() {
        let totalQty = 0;
        Object.values(cart).forEach(item => totalQty += item.qty);

        if (totalQty > 0) {
            cartBubble.style.display = "flex";
            cartBubble.textContent = totalQty;
        } else {
            cartBubble.style.display = "none";
        }
    }

    updateCartBubble();
});

document.querySelectorAll('.slider-container').forEach(container => {
    const list = container.querySelector('.item-list');
    const left = container.querySelector('.left-btn');
    const right = container.querySelector('.right-btn');

    let scrollAmount = 0;
    const scrollStep = 320;

    if (right) right.addEventListener('click', () => {
        list.scrollTo({
            left: scrollAmount += scrollStep,
            behavior: "smooth"
        });
    });

    if (left) left.addEventListener('click', () => {
        list.scrollTo({
            left: scrollAmount -= scrollStep,
            behavior: "smooth"
        });
    });
});
