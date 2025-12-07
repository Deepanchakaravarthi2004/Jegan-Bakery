// Main App Logic - Navigation, Dark Mode, Mobile Menu, Initialization

const DEFAULT_BAKERY_MENU = [
    { id: 1, name: 'Gulab Jamun', price: 50, category: 'Sweets', image: '' },
    { id: 2, name: 'Rasgulla', price: 45, category: 'Sweets', image: '' },
    { id: 3, name: 'Kaju Katli', price: 80, category: 'Sweets', image: '' },
    { id: 4, name: 'Murukku', price: 120, category: 'Snacks', image: '' },
    { id: 5, name: 'Samosa', price: 15, category: 'Snacks', image: '' },
    { id: 6, name: 'Bonda', price: 20, category: 'Snacks', image: '' },
    { id: 7, name: 'Tea', price: 15, category: 'Beverages', image: '' },
    { id: 8, name: 'Coffee', price: 20, category: 'Beverages', image: '' },
    { id: 9, name: 'Cold Drink', price: 25, category: 'Beverages', image: '' }
];

const DEFAULT_RESTAURANT_MENU = [
    { id: 1, name: 'Idli', price: 30, category: 'Breakfast', image: '' },
    { id: 2, name: 'Dosa', price: 40, category: 'Breakfast', image: '' },
    { id: 3, name: 'Pongal', price: 35, category: 'Breakfast', image: '' },
    { id: 4, name: 'Veg Thali', price: 120, category: 'Meals', image: '' },
    { id: 5, name: 'Rice Plate', price: 80, category: 'Meals', image: '' },
    { id: 6, name: 'Chicken Fry', price: 150, category: 'Non-Veg', image: '' },
    { id: 7, name: 'Fish Curry', price: 180, category: 'Non-Veg', image: '' },
    { id: 8, name: 'Paneer Butter Masala', price: 140, category: 'Veg', image: '' },
    { id: 9, name: 'Gobi Manchurian', price: 100, category: 'Starters', image: '' },
    { id: 10, name: 'Chicken 65', price: 160, category: 'Starters', image: '' }
];

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeLogin();
    setupAutoLogout();
});

// Auto-logout when page is closed (removed - only logout on button click)
function setupAutoLogout() {
    // Removed auto-logout on page close/reload
    // Users will only be logged out when they click the logout button
    // Session persists across page reloads
}

function initializeLogin() {
    // Check if user is already logged in
    const isLoggedIn = localStorage.getItem('jegan_logged_in') === 'true';
    const loginScreen = document.getElementById('login-screen');
    const mainContent = document.querySelector('.main-content');
    
    if (isLoggedIn) {
        // User is logged in, show main app
        if (loginScreen) loginScreen.classList.add('hidden');
        if (mainContent) mainContent.classList.remove('hidden');
        initializeApp();
    } else {
        // Show login screen
        if (loginScreen) loginScreen.classList.remove('hidden');
        if (mainContent) mainContent.classList.add('hidden');
        setupMainLogin();
    }
}

function setupMainLogin() {
    const loginForm = document.getElementById('main-login-form');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleMainLogin();
    });
}

function handleMainLogin() {
    const userType = document.getElementById('login-user-type').value;
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const branch = document.getElementById('login-branch').value;
    
    if (!userType || !username || !password || !branch) {
        alert('Please fill all fields');
        return;
    }
    
    // Get accounts - try to use getAdminAccounts if available, otherwise use default
    let accounts = [];
    if (typeof getAdminAccounts === 'function') {
        accounts = getAdminAccounts();
    } else {
        // Fallback to default accounts if admin.js hasn't loaded yet
        accounts = [
            { id: 1, username: 'admin1', password: 'admin123', name: 'Admin 1', branches: ['All'], role: 'admin', userType: 'admin' },
            { id: 2, username: 'admin2', password: 'admin123', name: 'Admin 2', branches: ['All'], role: 'admin', userType: 'admin' },
            { id: 3, username: 'admin3', password: 'admin123', name: 'Admin 3', branches: ['All'], role: 'admin', userType: 'admin' },
            { id: 4, username: 'manager1', password: 'mgr123', name: 'Manager 1', branches: ['Manaparai'], role: 'manager', userType: 'manager' },
            { id: 5, username: 'manager2', password: 'mgr123', name: 'Manager 2', branches: ['Trichy'], role: 'manager', userType: 'manager' },
            { id: 6, username: 'manager3', password: 'mgr123', name: 'Manager 3', branches: ['Madurai'], role: 'manager', userType: 'manager' }
        ];
    }
    
    const account = accounts.find(acc => 
        acc.username === username && 
        acc.password === password &&
        acc.userType === userType
    );
    
    if (!account) {
        alert('Invalid credentials');
        return;
    }
    
    const hasAccess = account.branches.includes('All') || account.branches.includes(branch);
    if (!hasAccess) {
        alert('This user is not authorized for the selected branch');
        return;
    }
    
    // Save login info
    localStorage.setItem('jegan_logged_in', 'true');
    localStorage.setItem('jegan_user', account.username);
    localStorage.setItem('jegan_user_type', account.userType);
    localStorage.setItem('jegan_user_role', account.role);
    localStorage.setItem('jegan_user_name', account.name);
    setCurrentBranch(branch);
    
    // Hide login, show main app
    const loginScreen = document.getElementById('login-screen');
    const mainContent = document.querySelector('.main-content');
    if (loginScreen) loginScreen.classList.add('hidden');
    if (mainContent) mainContent.classList.remove('hidden');
    
    // Initialize app
    initializeApp();
    
    // If admin, initialize admin dashboard after a short delay
    if (account.userType === 'admin' && typeof initAdmin === 'function') {
        setTimeout(() => {
            initAdmin();
        }, 300);
    }
    
    showNotification(`Welcome ${account.name}!`, 'success');
}

function initializeApp() {
    // Initialize dark mode
    initializeDarkMode();
    
    // Initialize navigation
    initializeNavigation();
    
    // Initialize mobile menu
    initializeMobileMenu();
    
    // Initialize default data
    initializeDefaultData();
    setupQuickLogout();
    applyRolePermissions();
    updateBranchLabels();
    
    // Check admin login status
    checkAdminStatus();
    
    // Show home page by default
    showTab('home');
}

// Dark Mode Functions
function initializeDarkMode() {
    const savedTheme = localStorage.getItem('jegan_dark_mode') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const toggle = document.getElementById('darkModeToggle');
    if (toggle) {
        toggle.addEventListener('click', toggleDarkMode);
        updateDarkModeIcon(savedTheme);
    }
}

function toggleDarkMode() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('jegan_dark_mode', newTheme);
    updateDarkModeIcon(newTheme);
}

function updateDarkModeIcon(theme) {
    const toggle = document.getElementById('darkModeToggle');
    if (toggle) {
        toggle.querySelector('span').textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

// Navigation Functions
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.getAttribute('data-tab');
            showTab(tab);
            
            // Close mobile menu if open
            const nav = document.getElementById('mainNav');
            if (nav) {
                nav.classList.remove('active');
            }
        });
    });
}

function showTab(tabName) {
    if (isTabRestrictedForRole(tabName)) {
        showNotification('Access restricted for your role', 'error');
        return;
    }

    // Hide all tabs
    const allTabs = document.querySelectorAll('.tab-content');
    allTabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Update active nav link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-tab') === tabName) {
            link.classList.add('active');
        }
    });
    
    // Trigger tab-specific initialization
    if (typeof window[`init${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`] === 'function') {
        window[`init${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`]();
    }
}

// Mobile Menu Functions
function initializeMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const nav = document.getElementById('mainNav');
    
    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            nav.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!nav.contains(e.target) && !toggle.contains(e.target)) {
                nav.classList.remove('active');
            }
        });
    }
}

// Initialize Default Data
function initializeDefaultData(branch = getCurrentBranch()) {
    if (!localStorage.getItem('jegan_branch')) {
        setCurrentBranch(DEFAULT_BRANCH);
        branch = DEFAULT_BRANCH;
    }

    ensureBranchDefaults(branch);
}

function ensureBranchDefaults(branch) {
    ensureMenuDefaults('bakery', DEFAULT_BAKERY_MENU, branch);
    ensureMenuDefaults('restaurant', DEFAULT_RESTAURANT_MENU, branch);
    ensureInvoiceCounters(branch);
    ensureRevenueStore(branch);
    ensureQRCodeStore(branch);
}

function ensureMenuDefaults(type, defaults, branch) {
    const key = getBranchKey(`${type}_menu`, branch);
    if (!localStorage.getItem(key)) {
        setBranchData(`${type}_menu`, defaults, branch);
    }
}

function ensureInvoiceCounters(branch) {
    if (localStorage.getItem(getBranchKey('invoice_counter_bakery', branch)) === null) {
        setBranchNumber('invoice_counter_bakery', 0, branch);
    }
    if (localStorage.getItem(getBranchKey('invoice_counter_restaurant', branch)) === null) {
        setBranchNumber('invoice_counter_restaurant', 0, branch);
    }
}

function ensureRevenueStore(branch) {
    if (!localStorage.getItem(getBranchKey('revenue_logs', branch))) {
        setBranchData('revenue_logs', [], branch);
    }
    if (!localStorage.getItem(getBranchKey('bakery_cart', branch))) {
        setBranchData('bakery_cart', [], branch);
    }
    if (!localStorage.getItem(getBranchKey('restaurant_cart', branch))) {
        setBranchData('restaurant_cart', [], branch);
    }
    if (!localStorage.getItem(getBranchKey('production_entries', branch))) {
        setBranchData('production_entries', [], branch);
    }
}

function ensureQRCodeStore(branch) {
    if (!localStorage.getItem(getBranchKey('admin_qr', branch))) {
        setBranchData('admin_qr', '', branch);
    }
}

function updateBranchLabels() {
    const branch = getCurrentBranch();
    const labels = document.querySelectorAll('[data-branch-label]');
    labels.forEach(label => {
        label.textContent = branch;
    });
}

// Admin Status Check
function checkAdminStatus() {
    // Check main login status instead of admin login
    const isLoggedIn = localStorage.getItem('jegan_logged_in') === 'true';
    const userType = localStorage.getItem('jegan_user_type');
    const isAdmin = userType === 'admin';
    const adminDashboardSection = document.getElementById('admin-dashboard-section');
    
    // Show admin dashboard only if logged in as admin
    if (adminDashboardSection) {
        if (isLoggedIn && isAdmin) {
            adminDashboardSection.classList.remove('hidden');
        } else {
            adminDashboardSection.classList.add('hidden');
        }
    }

    applyRolePermissions();
}

// Export functions for use in other modules
window.showTab = showTab;
window.checkAdminStatus = checkAdminStatus;
window.initializeDefaultData = initializeDefaultData;
window.getCurrentBranch = getCurrentBranch;
window.ensureBranchDefaults = ensureBranchDefaults;
window.updateBranchLabels = updateBranchLabels;
window.applyRolePermissions = applyRolePermissions;

function setupQuickLogout() {
    const quickLogout = document.getElementById('quickLogout');
    if (!quickLogout) return;
    quickLogout.addEventListener('click', () => {
        performMainLogout();
    });
}

function performMainLogout() {
    if (confirm('Logout?')) {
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
        
        // Setup login form again
        setupMainLogin();
        
        showNotification('Logged out successfully', 'success');
    }
}

// Export for global access
window.performMainLogout = performMainLogout;

function applyRolePermissions() {
    const userType = localStorage.getItem('jegan_user_type') || 'guest';
    const isLoggedIn = localStorage.getItem('jegan_logged_in') === 'true';
    const isManager = userType === 'manager';
    const isAdmin = userType === 'admin';

    const quickLogout = document.getElementById('quickLogout');
    if (quickLogout) {
        quickLogout.classList.toggle('hidden', !isLoggedIn);
    }

    // Show/hide Admin Settings button
    const adminSettingsBtn = document.getElementById('admin-settings-btn');
    if (adminSettingsBtn) {
        adminSettingsBtn.style.display = isAdmin ? 'inline-flex' : 'none';
        // Remove old listeners and add new one
        const newBtn = adminSettingsBtn.cloneNode(true);
        adminSettingsBtn.parentNode.replaceChild(newBtn, adminSettingsBtn);
        newBtn.addEventListener('click', () => {
            showTab('admin');
        });
    }

    // Show/hide Sales Report tab (only for admins)
    const dashboardTab = document.querySelector('.nav-link[data-tab="dashboard"]');
    if (dashboardTab) {
        const parent = dashboardTab.closest('li');
        if (parent) {
            parent.style.display = isAdmin ? '' : 'none';
        }
    }

    // Show/hide Admin Settings tab (only for admins)
    const adminTab = document.querySelector('.nav-link[data-tab="admin"]');
    if (adminTab) {
        const parent = adminTab.closest('li');
        if (parent) {
            parent.style.display = isAdmin ? '' : 'none';
        }
    }

    // Show/hide admin-only sections
    const adminSections = document.querySelectorAll('.admin-only');
    adminSections.forEach(section => {
        if (section.id === 'admin' || section.classList.contains('tab-content')) {
            // For tab content, use display style
            section.style.display = isAdmin ? '' : 'none';
        } else {
            // For other admin sections, use hidden class
            section.classList.toggle('hidden', !isAdmin);
        }
    });

    const managerMessage = document.getElementById('admin-manager-message');
    if (managerMessage) {
        managerMessage.classList.toggle('hidden', !isManager);
    }
    
    // Hide Production Entry tab for managers (only admins can manage production)
    const productionTab = document.querySelector('.nav-link[data-tab="production"]');
    if (productionTab) {
        const parent = productionTab.closest('li');
        if (parent) {
            parent.style.display = isAdmin ? '' : 'none';
        }
    }
    
    // If manager tries to access admin/dashboard/production tabs, redirect to home
    const activeTab = getActiveTab();
    if (isManager && (activeTab === 'dashboard' || activeTab === 'admin' || activeTab === 'production')) {
        showTab('home');
    }
    
    // Initialize admin dashboard if admin is logged in
    if (isAdmin && typeof initAdmin === 'function') {
        // Check if admin dashboard needs initialization
        const adminDashboard = document.getElementById('admin-dashboard-section');
        if (adminDashboard && !adminDashboard.classList.contains('initialized')) {
            setTimeout(() => {
                initAdmin();
                adminDashboard.classList.add('initialized');
            }, 100);
        }
    }
}

function getActiveTab() {
    const activeTab = document.querySelector('.tab-content.active');
    return activeTab ? activeTab.id : 'home';
}

function isTabRestrictedForRole(tabName) {
    const role = localStorage.getItem('jegan_admin_role') || 'guest';
    if (role !== 'manager') return false;
    const restrictedTabs = ['production', 'dashboard'];
    return restrictedTabs.includes(tabName);
}

