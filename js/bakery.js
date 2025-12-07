// Bakery POS System

let bakeryCart = [];
let currentBakeryCategory = 'all';
let bakerySearchTerm = '';

function initBakery() {
    loadBakeryCart();
    renderBakeryMenu();
    setupBakeryEventListeners();
}

function setupBakeryEventListeners() {
    // Search
    const searchInput = document.getElementById('bakery-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            bakerySearchTerm = e.target.value.toLowerCase();
            renderBakeryMenu();
        });
    }
    
    // Category filters
    const filterBtns = document.querySelectorAll('#bakery-menu-section .filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentBakeryCategory = btn.getAttribute('data-category');
            renderBakeryMenu();
        });
    });
    
    // View cart button
    const viewCartBtn = document.getElementById('bakery-view-cart-btn');
    if (viewCartBtn) {
        viewCartBtn.addEventListener('click', () => {
            showBakerySection('cart');
        });
    }
    
    // Cart actions
    const addItemsBtn = document.getElementById('bakery-add-items');
    if (addItemsBtn) {
        addItemsBtn.addEventListener('click', () => {
            showBakerySection('menu');
        });
    }
    
    const backToMenuBtn = document.getElementById('bakery-back-to-menu');
    if (backToMenuBtn) {
        backToMenuBtn.addEventListener('click', () => {
            showBakerySection('menu');
        });
    }
    
    const clearCartBtn = document.getElementById('bakery-clear-cart');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (confirm('Clear cart?')) {
                bakeryCart = [];
                saveBakeryCart();
                renderBakeryCart();
            }
        });
    }
    
    const proceedPaymentBtn = document.getElementById('bakery-proceed-payment');
    if (proceedPaymentBtn) {
        proceedPaymentBtn.addEventListener('click', () => {
            if (bakeryCart.length === 0) {
                alert('Cart is empty!');
                return;
            }
            showBakerySection('payment');
        });
    }
    
    // Payment actions
    const backToCartBtn = document.getElementById('bakery-back-to-cart');
    if (backToCartBtn) {
        backToCartBtn.addEventListener('click', () => {
            showBakerySection('cart');
        });
    }
    
    const paymentMethodInputs = document.querySelectorAll('input[name="bakery-payment-method"]');
    paymentMethodInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            const qrDisplay = document.getElementById('bakery-qr-display');
            if (e.target.value === 'upi' && qrDisplay) {
                qrDisplay.classList.remove('hidden');
                loadBakeryQR();
            } else if (qrDisplay) {
                qrDisplay.classList.add('hidden');
            }
        });
    });
    
    const paymentDoneBtn = document.getElementById('bakery-payment-done');
    if (paymentDoneBtn) {
        paymentDoneBtn.addEventListener('click', () => {
            processBakeryPayment();
        });
    }
    
    // Invoice actions
    const printInvoiceBtn = document.getElementById('bakery-print-invoice');
    if (printInvoiceBtn) {
        printInvoiceBtn.addEventListener('click', () => {
            window.print();
        });
    }
    
    const backToMenuFromInvoiceBtn = document.getElementById('bakery-back-to-menu-from-invoice');
    if (backToMenuFromInvoiceBtn) {
        backToMenuFromInvoiceBtn.addEventListener('click', () => {
            bakeryCart = [];
            saveBakeryCart();
            showBakerySection('menu');
        });
    }
}

function renderBakeryMenu() {
    const menuContainer = document.getElementById('bakery-menu');
    if (!menuContainer) return;
    
    const menu = getBranchData('bakery_menu', DEFAULT_BAKERY_MENU);
    
    // Filter menu
    let filteredMenu = menu.filter(item => {
        const matchesCategory = currentBakeryCategory === 'all' || item.category === currentBakeryCategory;
        const matchesSearch = !bakerySearchTerm || item.name.toLowerCase().includes(bakerySearchTerm);
        return matchesCategory && matchesSearch;
    });
    
    if (filteredMenu.length === 0) {
        menuContainer.innerHTML = '<p>No items found.</p>';
        return;
    }
    
    menuContainer.innerHTML = filteredMenu.map(item => `
        <div class="menu-item-card">
            ${item.image ? `<img src="${item.image}" alt="${item.name}" class="menu-item-image">` : '<div class="menu-item-image" style="display:flex;align-items:center;justify-content:center;font-size:3rem;">🍰</div>'}
            <div class="menu-item-name">${item.name}</div>
            <div class="menu-item-price">₹${item.price}</div>
            <button class="btn btn-primary" onclick="addToBakeryCart(${item.id})">Add to Cart</button>
        </div>
    `).join('');
}

function addToBakeryCart(itemId) {
    const menu = getBranchData('bakery_menu', DEFAULT_BAKERY_MENU);
    const item = menu.find(i => i.id === itemId);
    
    if (!item) return;
    
    const cartItem = bakeryCart.find(i => i.id === itemId);
    if (cartItem) {
        cartItem.quantity++;
    } else {
        bakeryCart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }
    
    saveBakeryCart();
    showNotification('Item added to cart', 'success');
}

function loadBakeryCart() {
    bakeryCart = getBranchData('bakery_cart', []);
    renderBakeryCart();
}

function saveBakeryCart() {
    setBranchData('bakery_cart', bakeryCart);
    renderBakeryCart();
}

function renderBakeryCart() {
    const cartItemsContainer = document.getElementById('bakery-cart-items');
    const cartTotalElement = document.getElementById('bakery-cart-total');
    
    if (!cartItemsContainer) return;
    
    if (bakeryCart.length === 0) {
        cartItemsContainer.innerHTML = '<tr><td colspan="5" style="text-align:center;">Cart is empty</td></tr>';
        if (cartTotalElement) cartTotalElement.textContent = '₹0';
        return;
    }
    
    cartItemsContainer.innerHTML = bakeryCart.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.name}</td>
            <td>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateBakeryQuantity(${item.id}, -1)">-</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateBakeryQuantity(${item.id}, 1)">+</button>
                </div>
            </td>
            <td>₹${item.price}</td>
            <td>₹${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
    `).join('');
    
    const total = calculateCartTotal(bakeryCart);
    if (cartTotalElement) {
        cartTotalElement.textContent = `₹${total.toFixed(2)}`;
    }
}

function updateBakeryQuantity(itemId, change) {
    const item = bakeryCart.find(i => i.id === itemId);
    if (!item) return;
    
    item.quantity += change;
    if (item.quantity <= 0) {
        bakeryCart = bakeryCart.filter(i => i.id !== itemId);
    }
    
    saveBakeryCart();
}

function showBakerySection(section) {
    const sections = ['menu', 'cart', 'payment', 'invoice'];
    sections.forEach(s => {
        const el = document.getElementById(`bakery-${s}-section`);
        if (el) {
            el.classList.add('hidden');
        }
    });
    
    const targetSection = document.getElementById(`bakery-${section}-section`);
    if (targetSection) {
        targetSection.classList.remove('hidden');
    }
    
    if (section === 'cart') {
        renderBakeryCart();
    } else if (section === 'payment') {
        const totalElement = document.getElementById('bakery-payment-total');
        if (totalElement) {
            totalElement.textContent = calculateCartTotal(bakeryCart).toFixed(2);
        }
    }
}

function loadBakeryQR() {
    const qrImage = document.getElementById('bakery-qr-image');
    if (!qrImage) return;
    
    const qrData = getBranchData('admin_qr', '');
    if (qrData) {
        qrImage.src = qrData;
    } else {
        qrImage.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5RUiBDb2RlPC90ZXh0Pjwvc3ZnPg==';
    }
}

function processBakeryPayment() {
    if (bakeryCart.length === 0) {
        alert('Cart is empty!');
        return;
    }
    
    const invoiceNumber = generateInvoiceNumber('bakery');
    const date = formatDate();
    const total = calculateCartTotal(bakeryCart);
    const cartSnapshot = bakeryCart.map(item => ({ ...item }));
    const itemsString = getItemsString(cartSnapshot);
    
    // Save invoice
    const invoices = getBranchData('bakery_invoices', []);
    invoices.push({
        invoiceNumber,
        date,
        items: cartSnapshot,
        itemsString,
        total,
        timestamp: new Date().toISOString()
    });
    setBranchData('bakery_invoices', invoices);
    
    // Save to revenue
    saveInvoiceToRevenue({
        invoiceNumber,
        date,
        itemsString,
        total
    }, 'Bakery');
    
    // Generate invoice display
    renderBakeryInvoice(invoiceNumber, date, total, cartSnapshot);
    
    // Clear cart
    bakeryCart = [];
    saveBakeryCart();
    
    // Show invoice section
    showBakerySection('invoice');
}

function renderBakeryInvoice(invoiceNumber, date, total, items) {
    const invoiceNumberEl = document.getElementById('bakery-invoice-number');
    const invoiceDateEl = document.getElementById('bakery-invoice-date');
    const invoiceBranchEl = document.getElementById('bakery-invoice-branch');
    const invoiceItemsEl = document.getElementById('bakery-invoice-items');
    const invoiceTotalEl = document.getElementById('bakery-invoice-total');
    
    if (invoiceNumberEl) invoiceNumberEl.textContent = invoiceNumber;
    if (invoiceDateEl) invoiceDateEl.textContent = date;
    if (invoiceBranchEl) invoiceBranchEl.textContent = getCurrentBranch();
    
    if (invoiceItemsEl) {
        invoiceItemsEl.innerHTML = items.map((item, index) => `
            <tr>
                <td class="col-sno">${index + 1}</td>
                <td class="col-item">${item.name}</td>
                <td class="col-qty">${item.quantity}</td>
                <td class="col-price">₹${parseFloat(item.price).toFixed(2)}</td>
                <td class="col-total">₹${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
        `).join('');
    }
    
    if (invoiceTotalEl) {
        invoiceTotalEl.textContent = `₹${total.toFixed(2)}`;
    }
}

// Export functions for global access
window.initBakery = initBakery;
window.addToBakeryCart = addToBakeryCart;
window.updateBakeryQuantity = updateBakeryQuantity;

