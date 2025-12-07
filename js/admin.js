// Admin Login and Settings

let editingMenuItemId = null;
let editingMenuType = null;
let editingAdminAccountId = null;

const AVAILABLE_BRANCHES = ['Manaparai', 'Trichy', 'Madurai'];
const DEFAULT_ADMIN_ACCOUNTS = [
    // Admins
    {
        id: 1,
        username: 'admin1',
        password: 'admin123',
        name: 'Admin 1',
        branches: ['All'],
        role: 'admin',
        userType: 'admin'
    },
    {
        id: 2,
        username: 'admin2',
        password: 'admin123',
        name: 'Admin 2',
        branches: ['All'],
        role: 'admin',
        userType: 'admin'
    },
    {
        id: 3,
        username: 'admin3',
        password: 'admin123',
        name: 'Admin 3',
        branches: ['All'],
        role: 'admin',
        userType: 'admin'
    },
    // Managers
    {
        id: 4,
        username: 'manager1',
        password: 'mgr123',
        name: 'Manager 1',
        branches: ['Manaparai'],
        role: 'manager',
        userType: 'manager'
    },
    {
        id: 5,
        username: 'manager2',
        password: 'mgr123',
        name: 'Manager 2',
        branches: ['Trichy'],
        role: 'manager',
        userType: 'manager'
    },
    {
        id: 6,
        username: 'manager3',
        password: 'mgr123',
        name: 'Manager 3',
        branches: ['Madurai'],
        role: 'manager',
        userType: 'manager'
    }
];

function getAdminAccounts() {
    const raw = localStorage.getItem('jegan_admin_accounts');
    if (!raw) {
        localStorage.setItem('jegan_admin_accounts', JSON.stringify(DEFAULT_ADMIN_ACCOUNTS));
        return [...DEFAULT_ADMIN_ACCOUNTS];
    }
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0) {
            localStorage.setItem('jegan_admin_accounts', JSON.stringify(DEFAULT_ADMIN_ACCOUNTS));
            return [...DEFAULT_ADMIN_ACCOUNTS];
        }
        return parsed;
    } catch (error) {
        localStorage.setItem('jegan_admin_accounts', JSON.stringify(DEFAULT_ADMIN_ACCOUNTS));
        return [...DEFAULT_ADMIN_ACCOUNTS];
    }
}

function saveAdminAccounts(accounts) {
    localStorage.setItem('jegan_admin_accounts', JSON.stringify(accounts));
}

function initAdmin() {
    // Skip admin login setup since we're using main login
    // setupAdminLogin();
    setupAdminDashboard();
    updateAdminContextUI();
}

function setupAdminLogin() {
    const loginForm = document.getElementById('admin-login-form');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleAdminLogin();
    });
}

function handleAdminLogin() {
    const username = document.getElementById('admin-username').value;
    const password = document.getElementById('admin-password').value;
    const branch = document.getElementById('admin-branch').value;
    
    const accounts = getAdminAccounts();
    const account = accounts.find(acc => acc.username === username && acc.password === password);

    if (!account || !branch) {
        alert('Invalid credentials or branch not selected');
        return;
    }

    const hasAccess = account.branches.includes('All') || account.branches.includes(branch);
    if (!hasAccess) {
        alert('This admin is not authorized for the selected branch');
        return;
    }

    localStorage.setItem('jegan_admin_logged_in', 'true');
    localStorage.setItem('jegan_admin_user', account.username);
    localStorage.setItem('jegan_admin_role', account.role);
    setCurrentBranch(branch);
    initializeDefaultData(branch);
    checkAdminStatus();
    updateAdminContextUI();
    if (typeof applyRolePermissions === 'function') {
        applyRolePermissions();
    }
    showNotification(`Welcome ${account.name}!`, 'success');

    document.getElementById('admin-login-form').reset();

    setTimeout(() => {
        window.location.reload();
    }, 300);
}

function setupAdminDashboard() {
    // Logout button - use main logout function
    const logoutBtn = document.getElementById('admin-logout');
    if (logoutBtn) {
        // Remove old event listeners
        const newLogoutBtn = logoutBtn.cloneNode(true);
        logoutBtn.parentNode.replaceChild(newLogoutBtn, logoutBtn);
        
        newLogoutBtn.addEventListener('click', () => {
            if (confirm('Logout from admin panel?')) {
                if (typeof performMainLogout === 'function') {
                    performMainLogout();
                } else {
                    performLogout();
                }
            }
        });
    }
    
    // Bakery menu management
    setupMenuManagement('bakery');
    
    // Restaurant menu management
    setupMenuManagement('restaurant');
    
    // QR code management
    setupQRManagement();
    
    // Backup & Restore
    setupBackupRestore();

    // Admin account management (superadmin only)
    setupAdminAccountManagement();

    updateAdminContextUI();
}

function performLogout(showToast = true) {
    // Clear all login data
    localStorage.setItem('jegan_logged_in', 'false');
    localStorage.removeItem('jegan_user');
    localStorage.removeItem('jegan_user_type');
    localStorage.removeItem('jegan_user_role');
    localStorage.removeItem('jegan_user_name');
    localStorage.setItem('jegan_admin_logged_in', 'false');
    localStorage.removeItem('jegan_admin_user');
    localStorage.removeItem('jegan_admin_role');
    
    // Show login screen and hide main content
    const loginScreen = document.getElementById('login-screen');
    const mainContent = document.querySelector('.main-content');
    
    if (loginScreen) loginScreen.classList.remove('hidden');
    if (mainContent) mainContent.classList.add('hidden');
    
    // Reset login form
    const loginForm = document.getElementById('main-login-form');
    if (loginForm) {
        loginForm.reset();
    }
    
    // Setup login form again if function exists
    if (typeof setupMainLogin === 'function') {
        setupMainLogin();
    }
    
    checkAdminStatus();
    updateAdminContextUI();
    if (typeof applyRolePermissions === 'function') {
        applyRolePermissions();
    }
    if (showToast) {
        showNotification('Logged out successfully', 'success');
    }
}

window.performLogout = performLogout;

function setupMenuManagement(type) {
    const addBtn = document.getElementById(`add-${type}-item`);
    const menuContainer = document.getElementById(`${type}-menu-admin`);
    
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            openMenuModal(type);
        });
    }
    
    renderAdminMenu(type);
}

function renderAdminMenu(type) {
    const menuContainer = document.getElementById(`${type}-menu-admin`);
    if (!menuContainer) return;
    
    const defaults = type === 'bakery' ? DEFAULT_BAKERY_MENU : DEFAULT_RESTAURANT_MENU;
    const menu = getBranchData(`${type}_menu`, defaults);
    
    if (menu.length === 0) {
        menuContainer.innerHTML = '<p>No items in menu. Click "Add Item" to add one.</p>';
        return;
    }
    
    menuContainer.innerHTML = menu.map(item => `
        <div class="admin-menu-item">
            <div class="admin-menu-item-info">
                <strong>${item.name}</strong><br>
                <small>₹${item.price} | ${item.category}</small>
            </div>
            <div class="admin-menu-item-actions">
                <button class="btn btn-secondary" onclick="editAdminMenuItem(${item.id}, '${type}')" style="padding:0.25rem 0.5rem;font-size:0.9rem;">Edit</button>
                <button class="btn btn-danger" onclick="deleteAdminMenuItem(${item.id}, '${type}')" style="padding:0.25rem 0.5rem;font-size:0.9rem;">Delete</button>
            </div>
        </div>
    `).join('');
}

function openMenuModal(type, itemId = null) {
    editingMenuItemId = itemId;
    editingMenuType = type;
    
    const modal = document.getElementById('menu-item-modal');
    const form = document.getElementById('menu-item-form');
    const title = document.getElementById('menu-modal-title');
    const categorySelect = document.getElementById('menu-item-category');
    
    if (!modal || !form) return;
    
    // Set categories based on type
    const categories = type === 'bakery' 
        ? ['Sweets', 'Snacks', 'Beverages']
        : ['Breakfast', 'Meals', 'Starters', 'Veg', 'Non-Veg'];
    
    if (categorySelect) {
        categorySelect.innerHTML = categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    }
    
    if (itemId) {
        const defaults = type === 'bakery' ? DEFAULT_BAKERY_MENU : DEFAULT_RESTAURANT_MENU;
        const menu = getBranchData(`${type}_menu`, defaults);
        const item = menu.find(i => i.id === itemId);
        if (item) {
            document.getElementById('menu-item-id').value = item.id;
            document.getElementById('menu-item-name').value = item.name;
            document.getElementById('menu-item-price').value = item.price;
            if (categorySelect) categorySelect.value = item.category;
            if (title) title.textContent = `Edit ${type.charAt(0).toUpperCase() + type.slice(1)} Menu Item`;
        }
    } else {
        form.reset();
        document.getElementById('menu-item-id').value = '';
        if (title) title.textContent = `Add ${type.charAt(0).toUpperCase() + type.slice(1)} Menu Item`;
    }
    
    document.getElementById('menu-item-type').value = type;
    
    // Setup image preview
    const imageInput = document.getElementById('menu-item-image');
    const imagePreview = document.getElementById('menu-item-image-preview');
    
    if (imageInput && imagePreview) {
        // Clear previous preview and remove old listeners
        imagePreview.innerHTML = '';
        
        // Show existing image if editing
        if (itemId) {
            const defaults = type === 'bakery' ? DEFAULT_BAKERY_MENU : DEFAULT_RESTAURANT_MENU;
            const menu = getBranchData(`${type}_menu`, defaults);
            const item = menu.find(i => i.id === itemId);
            if (item && item.image) {
                imagePreview.innerHTML = `<img src="${item.image}" alt="Preview" style="max-width:200px;max-height:200px;margin-top:10px;border-radius:5px;">`;
            }
        }
        
        // Remove old event listener if exists and add new one
        const newImageInput = imageInput.cloneNode(true);
        imageInput.parentNode.replaceChild(newImageInput, imageInput);
        
        newImageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const imageData = event.target.result;
                    imagePreview.innerHTML = `<img src="${imageData}" alt="Preview" style="max-width:200px;max-height:200px;margin-top:10px;border-radius:5px;">`;
                };
                reader.readAsDataURL(file);
            } else {
                alert('Please select a valid image file');
                newImageInput.value = '';
                imagePreview.innerHTML = '';
            }
        });
    }
    
    modal.classList.remove('hidden');
}

function closeMenuModal() {
    const modal = document.getElementById('menu-item-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
    const imageInput = document.getElementById('menu-item-image');
    const imagePreview = document.getElementById('menu-item-image-preview');
    if (imageInput) imageInput.value = '';
    if (imagePreview) imagePreview.innerHTML = '';
    editingMenuItemId = null;
    editingMenuType = null;
}

function saveMenuItem() {
    const id = document.getElementById('menu-item-id').value;
    const name = document.getElementById('menu-item-name').value;
    const price = parseFloat(document.getElementById('menu-item-price').value);
    const category = document.getElementById('menu-item-category').value;
    const imageInput = document.getElementById('menu-item-image');
    const imagePreview = document.getElementById('menu-item-image-preview');
    const type = document.getElementById('menu-item-type').value;
    
    if (!name || !price || !category || !type) {
        alert('Please fill all required fields');
        return;
    }
    
    // Get image data from preview or existing
    let imageData = '';
    if (imagePreview && imagePreview.querySelector('img')) {
        imageData = imagePreview.querySelector('img').src;
    } else if (id) {
        // Keep existing image if no new one uploaded
        const defaults = type === 'bakery' ? DEFAULT_BAKERY_MENU : DEFAULT_RESTAURANT_MENU;
        const menu = getBranchData(`${type}_menu`, defaults);
        const existingItem = menu.find(i => i.id === parseInt(id));
        if (existingItem && existingItem.image) {
            imageData = existingItem.image;
        }
    }
    
    const defaults = type === 'bakery' ? DEFAULT_BAKERY_MENU : DEFAULT_RESTAURANT_MENU;
    const menu = getBranchData(`${type}_menu`, defaults);
    
    if (id) {
        // Edit existing
        const index = menu.findIndex(i => i.id === parseInt(id));
        if (index !== -1) {
            menu[index] = {
                id: parseInt(id),
                name,
                price,
                category,
                image: imageData || ''
            };
        }
    } else {
        // Add new
        const newId = menu.length > 0 ? Math.max(...menu.map(i => i.id)) + 1 : 1;
        menu.push({
            id: newId,
            name,
            price,
            category,
            image: imageData || ''
        });
    }
    
    setBranchData(`${type}_menu`, menu);
    renderAdminMenu(type);
    closeMenuModal();
    showNotification('Menu item saved', 'success');
    
    // Refresh menu displays if on bakery/restaurant pages
    if (typeof renderBakeryMenu === 'function') renderBakeryMenu();
    if (typeof renderRestaurantMenu === 'function') renderRestaurantMenu();
}

function editAdminMenuItem(itemId, type) {
    openMenuModal(type, itemId);
}

function deleteAdminMenuItem(itemId, type) {
    if (confirm('Delete this menu item?')) {
        const defaults = type === 'bakery' ? DEFAULT_BAKERY_MENU : DEFAULT_RESTAURANT_MENU;
        const menu = getBranchData(`${type}_menu`, defaults);
        const filtered = menu.filter(i => i.id !== itemId);
        setBranchData(`${type}_menu`, filtered);
        renderAdminMenu(type);
        showNotification('Menu item deleted', 'success');
        
        // Refresh menu displays
        if (typeof renderBakeryMenu === 'function') renderBakeryMenu();
        if (typeof renderRestaurantMenu === 'function') renderRestaurantMenu();
    }
}

function setupQRManagement() {
    const qrUpload = document.getElementById('qr-upload');
    const qrPreview = document.getElementById('qr-preview');
    
    // Load existing QR
    const existingQR = getBranchData('admin_qr', '');
    if (existingQR && qrPreview) {
        qrPreview.innerHTML = `<img src="${existingQR}" alt="QR Code" style="max-width:200px;">`;
    }
    
    if (qrUpload) {
        qrUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const imageData = event.target.result;
                    setBranchData('admin_qr', imageData);
                    if (qrPreview) {
                        qrPreview.innerHTML = `<img src="${imageData}" alt="QR Code" style="max-width:200px;">`;
                    }
                    showNotification('QR code updated', 'success');
                    if (typeof loadBakeryQR === 'function') loadBakeryQR();
                    if (typeof loadRestaurantQR === 'function') loadRestaurantQR();
                };
                reader.readAsDataURL(file);
            } else {
                alert('Please select a valid image file');
            }
        });
    }
}

function setupBackupRestore() {
    const downloadBtn = document.getElementById('download-backup');
    const restoreInput = document.getElementById('restore-backup');
    
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            downloadBackup();
        });
    }
    
    if (restoreInput) {
        restoreInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file && file.name.endsWith('.json')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const backup = JSON.parse(event.target.result);
                        restoreBackup(backup);
                    } catch (error) {
                        alert('Invalid backup file');
                    }
                };
                reader.readAsText(file);
            } else {
                alert('Please select a valid JSON backup file');
            }
        });
    }
}

function setupAdminAccountManagement() {
    const section = document.getElementById('admin-accounts-section');
    if (!section) return;
    const role = localStorage.getItem('jegan_admin_role');
    if (role !== 'superadmin') {
        section.classList.add('hidden');
        return;
    }
    section.classList.remove('hidden');

    const addBtn = document.getElementById('add-admin-account');
    if (addBtn) {
        addBtn.onclick = () => openAdminAccountModal();
    }

    renderAdminAccounts();
}

function renderAdminAccounts() {
    const list = document.getElementById('admin-accounts-list');
    if (!list) return;
    const accounts = getAdminAccounts();
    if (!accounts.length) {
        list.innerHTML = '<p>No admin accounts have been created yet.</p>';
        return;
    }

    const currentUser = localStorage.getItem('jegan_admin_user');
    list.innerHTML = accounts.map(account => `
        <div class="admin-menu-item">
            <div class="admin-menu-item-info">
                <strong>${account.name}</strong><br>
                <small>${account.username} • ${account.role} • Branches: ${account.branches.join(', ')}</small>
            </div>
            <div class="admin-menu-item-actions">
                <button class="btn btn-secondary" onclick="editAdminAccount(${account.id})" style="padding:0.25rem 0.5rem;font-size:0.9rem;">Edit</button>
                ${account.username === currentUser ? '<span style="font-size:0.85rem;color:var(--text-color);opacity:0.7;">Active</span>' : `<button class="btn btn-danger" onclick="deleteAdminAccount(${account.id})" style="padding:0.25rem 0.5rem;font-size:0.9rem;">Delete</button>`}
            </div>
        </div>
    `).join('');
}

function openAdminAccountModal(accountId = null) {
    editingAdminAccountId = accountId;
    const modal = document.getElementById('admin-account-modal');
    const form = document.getElementById('admin-account-form');
    const title = document.getElementById('admin-account-modal-title');
    if (!modal || !form) return;

    form.reset();
    const allCheckbox = document.getElementById('admin-account-branch-all');
    if (allCheckbox) allCheckbox.checked = false;
    toggleBranchCheckboxState(false);

    if (accountId) {
        const account = getAdminAccounts().find(acc => acc.id === accountId);
        if (account) {
            document.getElementById('admin-account-id').value = account.id;
            document.getElementById('admin-account-name').value = account.name;
            document.getElementById('admin-account-username').value = account.username;
            document.getElementById('admin-account-password').value = account.password;
            document.getElementById('admin-account-role').value = account.role;

            if (account.branches.includes('All')) {
                if (allCheckbox) {
                    allCheckbox.checked = true;
                    toggleBranchCheckboxState(true);
                }
            } else {
                const branchBoxes = document.querySelectorAll('.admin-branch-option');
                branchBoxes.forEach(box => {
                    box.checked = account.branches.includes(box.value);
                });
            }

            if (title) title.textContent = 'Edit Admin Account';
        }
    } else {
        document.getElementById('admin-account-id').value = '';
        if (title) title.textContent = 'Add Admin Account';
    }

    modal.classList.remove('hidden');
}

function closeAdminAccountModal() {
    const modal = document.getElementById('admin-account-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
    editingAdminAccountId = null;
}

function getSelectedBranches() {
    const allCheckbox = document.getElementById('admin-account-branch-all');
    if (allCheckbox && allCheckbox.checked) {
        return ['All'];
    }
    const selected = Array.from(document.querySelectorAll('.admin-branch-option'))
        .filter(cb => cb.checked)
        .map(cb => cb.value);
    return selected;
}

function saveAdminAccount(event) {
    event.preventDefault();
    const idValue = document.getElementById('admin-account-id').value;
    const name = document.getElementById('admin-account-name').value.trim();
    const username = document.getElementById('admin-account-username').value.trim();
    const password = document.getElementById('admin-account-password').value.trim();
    const role = document.getElementById('admin-account-role').value;
    const branches = getSelectedBranches();

    if (!name || !username || !password || !role) {
        alert('Please fill all required fields');
        return;
    }
    if (!branches.length) {
        alert('Select at least one branch');
        return;
    }

    const accounts = getAdminAccounts();
    const existingIndex = accounts.findIndex(acc => acc.username === username);
    const editingId = idValue ? parseInt(idValue, 10) : null;

    if (existingIndex !== -1 && accounts[existingIndex].id !== editingId) {
        alert('Username already exists. Choose another username.');
        return;
    }

    if (editingId) {
        const accountIndex = accounts.findIndex(acc => acc.id === editingId);
        if (accountIndex !== -1) {
            accounts[accountIndex] = {
                ...accounts[accountIndex],
                name,
                username,
                password,
                role,
                branches
            };
        }
    } else {
        const newId = accounts.length > 0 ? Math.max(...accounts.map(acc => acc.id)) + 1 : 1;
        accounts.push({
            id: newId,
            name,
            username,
            password,
            role,
            branches
        });
    }

    saveAdminAccounts(accounts);
    renderAdminAccounts();
    closeAdminAccountModal();
    showNotification('Admin account saved', 'success');
}

function editAdminAccount(accountId) {
    openAdminAccountModal(accountId);
}

function deleteAdminAccount(accountId) {
    const accounts = getAdminAccounts();
    const account = accounts.find(acc => acc.id === accountId);
    if (!account) return;

    const currentUser = localStorage.getItem('jegan_admin_user');
    if (account.username === currentUser) {
        alert('You cannot delete the account you are currently using.');
        return;
    }

    const superAdmins = accounts.filter(acc => acc.role === 'superadmin');
    if (account.role === 'superadmin' && superAdmins.length <= 1) {
        alert('At least one superadmin must remain.');
        return;
    }

    if (confirm(`Delete admin account "${account.name}"?`)) {
        const updatedAccounts = accounts.filter(acc => acc.id !== accountId);
        saveAdminAccounts(updatedAccounts);
        renderAdminAccounts();
        showNotification('Admin account deleted', 'success');
    }
}

function toggleBranchCheckboxState(disable) {
    const branchBoxes = document.querySelectorAll('.admin-branch-option');
    branchBoxes.forEach(box => {
        box.checked = disable ? false : box.checked;
        box.disabled = disable;
    });
}

function handleAdminBranchAllToggle() {
    const allCheckbox = document.getElementById('admin-account-branch-all');
    if (!allCheckbox) return;
    if (allCheckbox.checked) {
        toggleBranchCheckboxState(true);
    } else {
        toggleBranchCheckboxState(false);
    }
}

function downloadBackup() {
    const backup = { timestamp: new Date().toISOString(), data: {} };
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('jegan_')) {
            backup.data[key] = localStorage.getItem(key);
        }
    }
    
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jegan-bakery-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Backup downloaded', 'success');
}

function restoreBackup(backup) {
    if (confirm('Restore backup? This will replace all current data.')) {
        if (backup && backup.data && typeof backup.data === 'object') {
            Object.entries(backup.data).forEach(([key, value]) => {
                if (key.startsWith('jegan_')) {
                    if (typeof value === 'string') {
                        localStorage.setItem(key, value);
                    } else {
                        localStorage.setItem(key, JSON.stringify(value));
                    }
                }
            });
        } else {
            alert('Invalid backup file structure');
            return;
        }
        
        showNotification('Backup restored successfully', 'success');
        
        // Refresh displays
        if (typeof renderAdminMenu === 'function') {
            renderAdminMenu('bakery');
            renderAdminMenu('restaurant');
        }
        if (typeof setupQRManagement === 'function') setupQRManagement();
        setTimeout(() => window.location.reload(), 300);
    }
}

function updateAdminContextUI() {
    const branchLabel = document.getElementById('admin-branch-pill');
    const userLabel = document.getElementById('admin-user-pill');
    const roleLabel = document.getElementById('admin-role-pill');

    const branch = getCurrentBranch();
    if (branchLabel) {
        branchLabel.textContent = `Branch: ${branch}`;
    }

    // Use main login user info instead of admin login
    const user = localStorage.getItem('jegan_user') || localStorage.getItem('jegan_user_name');
    if (userLabel) {
        userLabel.textContent = user ? `User: ${user}` : 'User: Guest';
    }

    const userType = localStorage.getItem('jegan_user_type');
    const role = userType === 'admin' ? 'Admin' : userType === 'manager' ? 'Manager' : 'viewer';
    if (roleLabel) {
        roleLabel.textContent = `Role: ${role}`;
    }

    if (typeof updateBranchLabels === 'function') {
        updateBranchLabels();
    }
}

// Setup menu item modal
document.addEventListener('DOMContentLoaded', () => {
    const menuForm = document.getElementById('menu-item-form');
    const closeMenuModalBtn = document.getElementById('close-menu-modal');
    const cancelMenuBtn = document.getElementById('cancel-menu-item');
    const menuModal = document.getElementById('menu-item-modal');
    const adminAccountForm = document.getElementById('admin-account-form');
    const closeAdminModalBtn = document.getElementById('close-admin-account-modal');
    const cancelAdminModalBtn = document.getElementById('cancel-admin-account');
    const adminAccountModal = document.getElementById('admin-account-modal');
    
    if (menuForm) {
        menuForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveMenuItem();
        });
    }
    
    if (closeMenuModalBtn) {
        closeMenuModalBtn.addEventListener('click', () => {
            closeMenuModal();
        });
    }
    
    if (cancelMenuBtn) {
        cancelMenuBtn.addEventListener('click', () => {
            closeMenuModal();
        });
    }
    
    if (menuModal) {
        menuModal.addEventListener('click', (e) => {
            if (e.target === menuModal) {
                closeMenuModal();
            }
        });
    }

    if (adminAccountForm) {
        adminAccountForm.addEventListener('submit', saveAdminAccount);
    }

    if (closeAdminModalBtn) {
        closeAdminModalBtn.addEventListener('click', closeAdminAccountModal);
    }

    if (cancelAdminModalBtn) {
        cancelAdminModalBtn.addEventListener('click', closeAdminAccountModal);
    }

    if (adminAccountModal) {
        adminAccountModal.addEventListener('click', (e) => {
            if (e.target === adminAccountModal) {
                closeAdminAccountModal();
            }
        });
    }

    const branchAllCheckbox = document.getElementById('admin-account-branch-all');
    if (branchAllCheckbox) {
        branchAllCheckbox.addEventListener('change', handleAdminBranchAllToggle);
    }
    const branchOptions = document.querySelectorAll('.admin-branch-option');
    branchOptions.forEach(option => {
        option.addEventListener('change', () => {
            const allCheckbox = document.getElementById('admin-account-branch-all');
            if (allCheckbox && allCheckbox.checked) {
                allCheckbox.checked = false;
                toggleBranchCheckboxState(false);
                option.checked = true;
            }
        });
    });
});

// Export functions for global access
window.initAdmin = initAdmin;
window.editAdminMenuItem = editAdminMenuItem;
window.deleteAdminMenuItem = deleteAdminMenuItem;
window.editAdminAccount = editAdminAccount;
window.deleteAdminAccount = deleteAdminAccount;
window.getAdminAccounts = getAdminAccounts;

