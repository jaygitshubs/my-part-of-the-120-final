function getCart() {
    return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let order = JSON.parse(localStorage.getItem("lastOrder") || "null");

document.addEventListener("DOMContentLoaded", () => {
    if (!order) {
        order = { items: cart, orderType: "pickup", fullname: "", address: "", city: "", zip: "", paymentMethod: "" };
    }

    const itemsContainer = document.getElementById("receipt-items");
    const receiptTotal = document.getElementById("receipt-total");
    const orderId = document.getElementById("order-id");
    const customerNameEl = document.getElementById("customer-name");
    const deliveryMethodEl = document.getElementById("delivery-method");
    const customerAddressEl = document.getElementById("customer-address");
    const deliveryAddressRow = document.querySelector('.delivery-address');

    orderId.textContent = Math.floor(100000 + Math.random() * 900000);

    itemsContainer.innerHTML = "";
    let total = 0;

    if (Array.isArray(order.items)) {
        order.items.forEach(item => {
            const div = document.createElement("div");
            div.classList.add("item-row");
            const qty = item.qty || 1;
            div.textContent = `${item.name} × ${qty} - $${(item.price * qty).toFixed(2)}`;
            itemsContainer.appendChild(div);
            total += item.price * qty;
        });
    }

    receiptTotal.textContent = `Total: $${total.toFixed(2)}`;

    customerNameEl.textContent = order.fullname || "N/A";
    deliveryMethodEl.textContent = order.orderType || "pickup";

    if (order.orderType === "delivery") {
        if (deliveryAddressRow) deliveryAddressRow.classList.remove('hidden');
        if (customerAddressEl) customerAddressEl.textContent = `${order.address || ""}${order.city ? ", " + order.city : ""}${order.zip ? ", " + order.zip : ""}`;
    }

    const root = document.getElementById('receipt-root');

    function downloadImageFromElement(el, type = 'image/png', filename = 'receipt.png') {
        const width = el.scrollWidth;
        const height = el.scrollHeight;
        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("width", width);
        svg.setAttribute("height", height);

        const foreignObject = document.createElementNS(svgNS, "foreignObject");
        foreignObject.setAttribute("width", "100%");
        foreignObject.setAttribute("height", "100%");

        const cloned = el.cloneNode(true);
        cloned.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
        cloned.style.boxSizing = "border-box";
        cloned.style.width = width + "px";
        cloned.style.height = height + "px";

        foreignObject.appendChild(cloned);
        svg.appendChild(foreignObject);

        const svgData = new XMLSerializer().serializeToString(svg);
        const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(svgBlob);

        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = window.getComputedStyle(el).backgroundColor || "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            URL.revokeObjectURL(url);

            if (type === 'image/jpeg') {
                const dataURL = canvas.toDataURL('image/jpeg', 0.95);
                const a = document.createElement('a');
                a.href = dataURL;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
            } else {
                const dataURL = canvas.toDataURL('image/png');
                const a = document.createElement('a');
                a.href = dataURL;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
            }
        };
        img.onerror = function () {
            window.open(location.href);
        };
        img.src = url;
    }

    const pdfBtn = document.getElementById('download-pdf');
    const jpgBtn = document.getElementById('download-jpg');

    if (jpgBtn) {
        jpgBtn.addEventListener('click', () => {
            downloadImageFromElement(root, 'image/jpeg', `receipt-${orderId.textContent}.jpg`);
        });
    }

    if (pdfBtn) {
        pdfBtn.addEventListener('click', () => {
            downloadImageFromElement(root, 'image/png', `receipt-${orderId.textContent}.png`);
            setTimeout(() => {
                const win = window.open('', '_blank');
                const imgSrc = document.querySelector('a[download]') ? document.querySelector('a[download]').href : null;
                if (imgSrc) {
                    win.document.write(`<img src="${imgSrc}" style="max-width:100%;"/>`);
                    win.document.close();
                    win.focus();
                    win.print();
                } else {
                    win.document.write('<p>Unable to generate PDF automatically. Use the JPG button and convert or print the image to PDF.</p>');
                    win.document.close();
                }
            }, 600);
        });
    }

    localStorage.removeItem("cart");
});
