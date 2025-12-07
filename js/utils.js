// Utility Functions for Jegan Bakery App

const DEFAULT_BRANCH = 'Manaparai';

function getCurrentBranch() {
    return localStorage.getItem('jegan_branch') || DEFAULT_BRANCH;
}

function setCurrentBranch(branch) {
    localStorage.setItem('jegan_branch', branch || DEFAULT_BRANCH);
}

function sanitizeBranch(branch) {
    return (branch || DEFAULT_BRANCH).toLowerCase().replace(/[^a-z0-9]/g, '_');
}

function getBranchKey(suffix, branch = getCurrentBranch()) {
    return `jegan_${sanitizeBranch(branch)}_${suffix}`;
}

function cloneValue(value) {
    if (value === undefined) return undefined;
    return JSON.parse(JSON.stringify(value));
}

function getBranchData(suffix, fallback, branch) {
    const raw = localStorage.getItem(getBranchKey(suffix, branch));
    if (!raw) {
        return cloneValue(fallback);
    }
    try {
        return JSON.parse(raw);
    } catch (error) {
        return cloneValue(fallback);
    }
}

function setBranchData(suffix, value, branch) {
    localStorage.setItem(getBranchKey(suffix, branch), JSON.stringify(value));
}

function getBranchNumber(suffix, fallback = 0, branch) {
    const raw = localStorage.getItem(getBranchKey(suffix, branch));
    if (raw === null || raw === undefined) return fallback;
    const parsed = parseInt(raw, 10);
    return Number.isNaN(parsed) ? fallback : parsed;
}

function setBranchNumber(suffix, value, branch) {
    localStorage.setItem(getBranchKey(suffix, branch), String(value));
}

// Generate unique invoice number
function generateInvoiceNumber(type = 'bakery') {
    const counterSuffix = type === 'bakery' ? 'invoice_counter_bakery' : 'invoice_counter_restaurant';
    const prefix = type === 'bakery' ? 'JEGAN-BILL' : 'REST-BILL';

    let counter = getBranchNumber(counterSuffix, 0) + 1;
    setBranchNumber(counterSuffix, counter);

    return `${prefix}-${String(counter).padStart(3, '0')}`;
}

// Format date
function formatDate(date = new Date()) {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}

// Format date for input
function formatDateForInput(date = new Date()) {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
}

// Get date range for filtering
function getDateRange(type) {
    const today = new Date();
    const start = new Date(today);
    
    switch(type) {
        case 'daily':
            start.setHours(0, 0, 0, 0);
            return { start, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
        case 'weekly':
            start.setDate(today.getDate() - 7);
            start.setHours(0, 0, 0, 0);
            return { start, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
        case 'monthly':
            start.setMonth(today.getMonth() - 1);
            start.setHours(0, 0, 0, 0);
            return { start, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
        default:
            return { start: new Date(0), end: new Date() };
    }
}

// Export table to PDF
function exportTableToPDF(tableId, filename, title) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text(title, 14, 15);
    
    // Get table data
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const rows = [];
    const headers = [];
    
    // Get headers
    const headerRow = table.querySelector('thead tr');
    if (headerRow) {
        headerRow.querySelectorAll('th').forEach(th => {
            headers.push(th.textContent.trim());
        });
    }
    
    // Get data rows
    table.querySelectorAll('tbody tr').forEach(tr => {
        const row = [];
        tr.querySelectorAll('td').forEach((td, index) => {
            // Skip action column if exists
            if (td.querySelector('.btn')) return;
            row.push(td.textContent.trim());
        });
        if (row.length > 0) rows.push(row);
    });
    
    // Add table
    doc.autoTable({
        head: [headers],
        body: rows,
        startY: 25,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [74, 144, 226] }
    });
    
    doc.save(filename);
}

// Export table to XLS
function exportTableToXLS(tableId, filename) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.table_to_sheet(table);
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, filename);
}

// Export data array to PDF
function exportDataToPDF(data, headers, filename, title) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text(title, 14, 15);
    
    const rows = data.map(row => headers.map(h => row[h] || ''));
    
    doc.autoTable({
        head: [headers],
        body: rows,
        startY: 25,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [74, 144, 226] }
    });
    
    doc.save(filename);
}

// Export data array to XLS
function exportDataToXLS(data, headers, filename) {
    const wb = XLSX.utils.book_new();
    const rows = [headers, ...data.map(row => headers.map(h => row[h] || ''))];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, filename);
}

// Calculate total from cart
function calculateCartTotal(cart) {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Get items string from cart
function getItemsString(cart) {
    return cart.map(item => `${item.name} (${item.quantity})`).join(', ');
}

// Save invoice to revenue
function saveInvoiceToRevenue(invoice, source) {
    const revenueLogs = getBranchData('revenue_logs', []);

    revenueLogs.push({
        billNo: invoice.invoiceNumber,
        items: invoice.itemsString,
        price: invoice.total,
        date: invoice.date,
        source: source,
        branch: getCurrentBranch(),
        timestamp: new Date().toISOString()
    });

    setBranchData('revenue_logs', revenueLogs);
}

// Get revenue logs
function getRevenueLogs() {
    return getBranchData('revenue_logs', []);
}

// Filter revenue by date
function filterRevenueByDate(logs, date) {
    if (!date) return logs;
    const filterDate = new Date(date);
    filterDate.setHours(0, 0, 0, 0);
    const nextDate = new Date(filterDate);
    nextDate.setDate(nextDate.getDate() + 1);
    
    return logs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= filterDate && logDate < nextDate;
    });
}

// Filter revenue by source
function filterRevenueBySource(logs, source) {
    if (!source || source === 'all') return logs;
    return logs.filter(log => log.source === source);
}

// Calculate daily revenue
function calculateDailyRevenue(logs) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return logs
        .filter(log => {
            const logDate = new Date(log.date);
            return logDate >= today && logDate < tomorrow;
        })
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
}

// Calculate monthly revenue
function calculateMonthlyRevenue(logs) {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayNextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    
    return logs
        .filter(log => {
            const logDate = new Date(log.date);
            return logDate >= firstDay && logDate < firstDayNextMonth;
        })
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
}

// Calculate revenue in date range
function calculateRevenueInRange(logs, start, end) {
    return logs
        .filter(log => {
            const logDate = new Date(log.date);
            return logDate >= start && logDate < end;
        })
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
}

// Get top selling items
function getTopSellingItems(limit = 10) {
    const logs = getRevenueLogs();
    const itemCounts = {};
    
    logs.forEach(log => {
        if (log.items) {
            // Parse items string like "Item1 (2), Item2 (1)"
            const items = log.items.split(',').map(i => i.trim());
            items.forEach(item => {
                const match = item.match(/^(.+?)\s*\((\d+)\)$/);
                if (match) {
                    const name = match[1].trim();
                    const qty = parseInt(match[2]);
                    itemCounts[name] = (itemCounts[name] || 0) + qty;
                }
            });
        }
    });
    
    return Object.entries(itemCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
}

// Format currency
function formatCurrency(amount) {
    return `₹${parseFloat(amount || 0).toFixed(2)}`;
}

// Validate email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate phone
function validatePhone(phone) {
    const re = /^[0-9]{10}$/;
    return re.test(phone.replace(/\D/g, ''));
}

// Show notification (simple alert for now)
function showNotification(message, type = 'info') {
    // Create a simple notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background-color: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#4a90e2'};
        color: white;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS for notification animation
if (!document.getElementById('notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

