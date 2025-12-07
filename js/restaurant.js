// Restaurant POS System

let restaurantCart = [];
let currentRestaurantCategory = 'all';
let restaurantSearchTerm = '';

function initRestaurant() {
    loadRestaurantCart();
    renderRestaurantMenu();
    setupRestaurantEventListeners();
}

function setupRestaurantEventListeners() {
    // Search
    const searchInput = document.getElementById('restaurant-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            restaurantSearchTerm = e.target.value.toLowerCase();
            renderRestaurantMenu();
        });
    }
    
    // Category filters
    const filterBtns = document.querySelectorAll('#restaurant-menu-section .filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentRestaurantCategory = btn.getAttribute('data-category');
            renderRestaurantMenu();
        });
    });
    
    // View cart button
    const viewCartBtn = document.getElementById('restaurant-view-cart-btn');
    if (viewCartBtn) {
        viewCartBtn.addEventListener('click', () => {
            showRestaurantSection('cart');
        });
    }
    
    // Cart actions
    const addItemsBtn = document.getElementById('restaurant-add-items');
    if (addItemsBtn) {
        addItemsBtn.addEventListener('click', () => {
            showRestaurantSection('menu');
        });
    }
    
    const backToMenuBtn = document.getElementById('restaurant-back-to-menu');
    if (backToMenuBtn) {
        backToMenuBtn.addEventListener('click', () => {
            showRestaurantSection('menu');
        });
    }
    
    const clearCartBtn = document.getElementById('restaurant-clear-cart');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (confirm('Clear cart?')) {
                restaurantCart = [];
                saveRestaurantCart();
                renderRestaurantCart();
            }
        });
    }
    
    const proceedPaymentBtn = document.getElementById('restaurant-proceed-payment');
    if (proceedPaymentBtn) {
        proceedPaymentBtn.addEventListener('click', () => {
            if (restaurantCart.length === 0) {
                alert('Cart is empty!');
                return;
            }
            showRestaurantSection('payment');
        });
    }
    
    // Payment actions
    const backToCartBtn = document.getElementById('restaurant-back-to-cart');
    if (backToCartBtn) {
        backToCartBtn.addEventListener('click', () => {
            showRestaurantSection('cart');
        });
    }
    
    const paymentMethodInputs = document.querySelectorAll('input[name="restaurant-payment-method"]');
    paymentMethodInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            const qrDisplay = document.getElementById('restaurant-qr-display');
            if (e.target.value === 'upi' && qrDisplay) {
                qrDisplay.classList.remove('hidden');
                loadRestaurantQR();
            } else if (qrDisplay) {
                qrDisplay.classList.add('hidden');
            }
        });
    });
    
    const paymentDoneBtn = document.getElementById('restaurant-payment-done');
    if (paymentDoneBtn) {
        paymentDoneBtn.addEventListener('click', () => {
            processRestaurantPayment();
        });
    }
    
    // Invoice actions
    const printInvoiceBtn = document.getElementById('restaurant-print-invoice');
    if (printInvoiceBtn) {
        printInvoiceBtn.addEventListener('click', () => {
            window.print();
        });
    }
    
    const backToMenuFromInvoiceBtn = document.getElementById('restaurant-back-to-menu-from-invoice');
    if (backToMenuFromInvoiceBtn) {
        backToMenuFromInvoiceBtn.addEventListener('click', () => {
            restaurantCart = [];
            saveRestaurantCart();
            showRestaurantSection('menu');
        });
    }
}

function renderRestaurantMenu() {
    const menuContainer = document.getElementById('restaurant-menu');
    if (!menuContainer) return;
    
    const menu = getBranchData('restaurant_menu', DEFAULT_RESTAURANT_MENU);
    
    // Filter menu
    let filteredMenu = menu.filter(item => {
        const matchesCategory = currentRestaurantCategory === 'all' || item.category === currentRestaurantCategory;
        const matchesSearch = !restaurantSearchTerm || item.name.toLowerCase().includes(restaurantSearchTerm);
        return matchesCategory && matchesSearch;
    });
    
    if (filteredMenu.length === 0) {
        menuContainer.innerHTML = '<p>No items found.</p>';
        return;
    }
    
    menuContainer.innerHTML = filteredMenu.map(item => `
        <div class="menu-item-card">
            ${item.image ? `<img src="${item.image}" alt="${item.name}" class="menu-item-image">` : '<div class="menu-item-image" style="display:flex;align-items:center;justify-content:center;font-size:3rem;">🍽️</div>'}
            <div class="menu-item-name">${item.name}</div>
            <div class="menu-item-price">₹${item.price}</div>
            <button class="btn btn-primary" onclick="addToRestaurantCart(${item.id})">Add to Cart</button>
        </div>
    `).join('');
}

function addToRestaurantCart(itemId) {
    const menu = getBranchData('restaurant_menu', DEFAULT_RESTAURANT_MENU);
    const item = menu.find(i => i.id === itemId);
    
    if (!item) return;
    
    const cartItem = restaurantCart.find(i => i.id === itemId);
    if (cartItem) {
        cartItem.quantity++;
    } else {
        restaurantCart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }
    
    saveRestaurantCart();
    showNotification('Item added to cart', 'success');
}

function loadRestaurantCart() {
    restaurantCart = getBranchData('restaurant_cart', []);
    renderRestaurantCart();
}

function saveRestaurantCart() {
    setBranchData('restaurant_cart', restaurantCart);
    renderRestaurantCart();
}

function renderRestaurantCart() {
    const cartItemsContainer = document.getElementById('restaurant-cart-items');
    const cartTotalElement = document.getElementById('restaurant-cart-total');
    
    if (!cartItemsContainer) return;
    
    if (restaurantCart.length === 0) {
        cartItemsContainer.innerHTML = '<tr><td colspan="5" style="text-align:center;">Cart is empty</td></tr>';
        if (cartTotalElement) cartTotalElement.textContent = '₹0';
        return;
    }
    
    cartItemsContainer.innerHTML = restaurantCart.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.name}</td>
            <td>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateRestaurantQuantity(${item.id}, -1)">-</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateRestaurantQuantity(${item.id}, 1)">+</button>
                </div>
            </td>
            <td>₹${item.price}</td>
            <td>₹${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
    `).join('');
    
    const total = calculateCartTotal(restaurantCart);
    if (cartTotalElement) {
        cartTotalElement.textContent = `₹${total.toFixed(2)}`;
    }
}

function updateRestaurantQuantity(itemId, change) {
    const item = restaurantCart.find(i => i.id === itemId);
    if (!item) return;
    
    item.quantity += change;
    if (item.quantity <= 0) {
        restaurantCart = restaurantCart.filter(i => i.id !== itemId);
    }
    
    saveRestaurantCart();
}

function showRestaurantSection(section) {
    const sections = ['menu', 'cart', 'payment', 'invoice'];
    sections.forEach(s => {
        const el = document.getElementById(`restaurant-${s}-section`);
        if (el) {
            el.classList.add('hidden');
        }
    });
    
    const targetSection = document.getElementById(`restaurant-${section}-section`);
    if (targetSection) {
        targetSection.classList.remove('hidden');
    }
    
    if (section === 'cart') {
        renderRestaurantCart();
    } else if (section === 'payment') {
        const totalElement = document.getElementById('restaurant-payment-total');
        if (totalElement) {
            totalElement.textContent = calculateCartTotal(restaurantCart).toFixed(2);
        }
    }
}

function loadRestaurantQR() {
    const qrImage = document.getElementById('restaurant-qr-image');
    if (!qrImage) return;
    
    const qrData = getBranchData('admin_qr', '');
    if (qrData) {
        qrImage.src = qrData;
    } else {
        qrImage.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5RUiBDb2RlPC90ZXh0Pjwvc3ZnPg==';
    }
}

function processRestaurantPayment() {
    if (restaurantCart.length === 0) {
        alert('Cart is empty!');
        return;
    }
    
    const invoiceNumber = generateInvoiceNumber('restaurant');
    const date = formatDate();
    const total = calculateCartTotal(restaurantCart);
    const cartSnapshot = restaurantCart.map(item => ({ ...item }));
    const itemsString = getItemsString(cartSnapshot);
    
    // Save invoice
    const invoices = getBranchData('restaurant_invoices', []);
    invoices.push({
        invoiceNumber,
        date,
        items: cartSnapshot,
        itemsString,
        total,
        timestamp: new Date().toISOString()
    });
    setBranchData('restaurant_invoices', invoices);
    
    // Save to revenue
    saveInvoiceToRevenue({
        invoiceNumber,
        date,
        itemsString,
        total
    }, 'Restaurant');
    
    // Generate invoice display
    renderRestaurantInvoice(invoiceNumber, date, total, cartSnapshot);
    
    // Clear cart
    restaurantCart = [];
    saveRestaurantCart();
    
    // Show invoice section
    showRestaurantSection('invoice');
}

function renderRestaurantInvoice(invoiceNumber, date, total, items) {
    const invoiceNumberEl = document.getElementById('restaurant-invoice-number');
    const invoiceDateEl = document.getElementById('restaurant-invoice-date');
    const invoiceBranchEl = document.getElementById('restaurant-invoice-branch');
    const invoiceItemsEl = document.getElementById('restaurant-invoice-items');
    const invoiceTotalEl = document.getElementById('restaurant-invoice-total');
    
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
window.initRestaurant = initRestaurant;
window.addToRestaurantCart = addToRestaurantCart;
window.updateRestaurantQuantity = updateRestaurantQuantity;

