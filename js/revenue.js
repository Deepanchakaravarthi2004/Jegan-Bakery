// Revenue Tracking

let todaysRevenueLogs = [];
let allRevenueLogs = [];
let filteredRevenueLogs = [];
let revenueChart = null;

function initRevenue() {
    const userType = localStorage.getItem('jegan_user_type');
    const isAdmin = userType === 'admin';
    
    // Show/hide views based on user type
    const managerView = document.getElementById('revenue-manager-view');
    const adminView = document.getElementById('revenue-admin-view');
    
    if (managerView) managerView.style.display = isAdmin ? 'none' : 'block';
    if (adminView) adminView.style.display = isAdmin ? 'block' : 'none';
    
    if (isAdmin) {
        initAdminRevenue();
    } else {
        initManagerRevenue();
    }
}

function initManagerRevenue() {
    loadRevenueLogs();
    renderRevenueSummary();
    renderRevenueTable();
}

function initAdminRevenue() {
    loadAllRevenueLogs();
    setupRevenueFilters();
    setupRevenueExport();
    updateRevenueDateInput();
    applyRevenueFilters();
}

function loadRevenueLogs() {
    const logs = getRevenueLogs();
    const todayStr = formatDate(new Date());
    todaysRevenueLogs = logs.filter(log => log.date === todayStr);
}

function loadAllRevenueLogs() {
    // Load all revenue logs from all branches
    allRevenueLogs = [];
    const branches = ['Manaparai', 'Trichy', 'Madurai'];
    
    branches.forEach(branch => {
        const branchLogs = getBranchData('revenue_logs', [], branch);
        branchLogs.forEach(log => {
            allRevenueLogs.push({ ...log, branch: log.branch || branch });
        });
    });
    
    // Sort by date (newest first)
    allRevenueLogs.sort((a, b) => {
        const dateA = new Date(a.timestamp || a.date);
        const dateB = new Date(b.timestamp || b.date);
        return dateB - dateA;
    });
}

function renderRevenueSummary() {
    const bakeryEl = document.getElementById('daily-bakery-revenue');
    const restaurantEl = document.getElementById('daily-restaurant-revenue');
    const totalEl = document.getElementById('daily-total-revenue');

    const bakeryTotal = todaysRevenueLogs
        .filter(log => log.source === 'Bakery')
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);

    const restaurantTotal = todaysRevenueLogs
        .filter(log => log.source === 'Restaurant')
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);

    if (bakeryEl) bakeryEl.textContent = formatCurrency(bakeryTotal);
    if (restaurantEl) restaurantEl.textContent = formatCurrency(restaurantTotal);
    if (totalEl) totalEl.textContent = formatCurrency(bakeryTotal + restaurantTotal);
}

function renderRevenueTable() {
    const tbody = document.getElementById('revenue-table-body');
    if (!tbody) return;

    if (todaysRevenueLogs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No payments recorded today.</td></tr>';
        return;
    }

    const sortedLogs = [...todaysRevenueLogs].sort((a, b) => {
        return new Date(b.timestamp || b.date) - new Date(a.timestamp || a.date);
    });

    tbody.innerHTML = sortedLogs.map((log, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${log.billNo}</td>
            <td>${log.source}</td>
            <td>${log.items}</td>
            <td>₹${parseFloat(log.price || 0).toFixed(2)}</td>
            <td>${formatLogTime(log)}</td>
        </tr>
    `).join('');
}

function setupRevenueFilters() {
    const applyBtn = document.getElementById('revenue-apply-filter');
    const rangeSelect = document.getElementById('revenue-range-filter');
    const dateInput = document.getElementById('revenue-date-filter');
    
    if (applyBtn) {
        applyBtn.addEventListener('click', applyRevenueFilters);
    }
    
    if (rangeSelect) {
        rangeSelect.addEventListener('change', () => {
            updateRevenueDateInput();
        });
    }
}

function updateRevenueDateInput() {
    const rangeSelect = document.getElementById('revenue-range-filter');
    const dateInput = document.getElementById('revenue-date-filter');
    
    if (!rangeSelect || !dateInput) return;
    
    const range = rangeSelect.value;
    const needsDate = range === 'daily' || range === 'custom';
    dateInput.disabled = !needsDate;
    
    if (range === 'daily' && !dateInput.value) {
        dateInput.value = formatDateForInput(new Date());
    }
}

function applyRevenueFilters() {
    const branchFilter = document.getElementById('revenue-branch-filter');
    const rangeSelect = document.getElementById('revenue-range-filter');
    const dateInput = document.getElementById('revenue-date-filter');
    const sourceFilter = document.getElementById('revenue-source-filter');
    
    if (!branchFilter || !rangeSelect || !sourceFilter) return;
    
    const branch = branchFilter.value;
    const range = rangeSelect.value;
    const source = sourceFilter.value;
    const baseDate = dateInput && dateInput.value ? new Date(dateInput.value) : new Date();
    
    // Get date range
    const { start, end, label } = getRevenueRangeBoundaries(range, baseDate);
    
    // Filter logs
    let filtered = allRevenueLogs.filter(log => {
        const logDate = new Date(log.timestamp || log.date);
        return logDate >= start && logDate <= end;
    });
    
    // Filter by branch
    if (branch !== 'all') {
        filtered = filtered.filter(log => (log.branch || getCurrentBranch()) === branch);
    }
    
    // Filter by source
    if (source !== 'Both') {
        filtered = filtered.filter(log => log.source === source);
    }
    
    filteredRevenueLogs = filtered;
    
    // Update UI
    updateRevenueSummary(filtered, label);
    renderRevenueAdminTable(filtered);
    renderRevenueChart(filtered);
    renderTopSellers(filtered);
}

function getRevenueRangeBoundaries(range, baseDate) {
    const date = baseDate ? new Date(baseDate) : new Date();
    let start, end, label = '';
    
    switch (range) {
        case 'weekly':
            start = getStartOfWeek(date);
            end = getEndOfWeek(date);
            label = 'Weekly';
            break;
        case 'monthly':
            start = new Date(date.getFullYear(), date.getMonth(), 1);
            end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
            label = 'Monthly';
            break;
        case 'yearly':
            start = new Date(date.getFullYear(), 0, 1);
            end = new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999);
            label = 'Yearly';
            break;
        case 'custom':
            start = getStartOfDay(date);
            end = getEndOfDay(date);
            label = `Custom (${formatDate(date)})`;
            break;
        case 'daily':
        default:
            start = getStartOfDay(date);
            end = getEndOfDay(date);
            label = `Daily (${formatDate(date)})`;
            break;
    }
    
    return { start, end, label };
}

function getStartOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

function getEndOfDay(date) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
}

function getStartOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return getStartOfDay(d);
}

function getEndOfWeek(date) {
    const start = getStartOfWeek(date);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return getEndOfDay(end);
}

function updateRevenueSummary(logs, label) {
    const titleEl = document.getElementById('revenue-filter-title');
    const totalEl = document.getElementById('revenue-filtered-total');
    const bakeryEl = document.getElementById('revenue-filtered-bakery');
    const restaurantEl = document.getElementById('revenue-filtered-restaurant');
    
    const total = logs.reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
    const bakeryTotal = logs.filter(log => log.source === 'Bakery')
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
    const restaurantTotal = logs.filter(log => log.source === 'Restaurant')
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
    
    if (titleEl) titleEl.textContent = `${label} Revenue`;
    if (totalEl) totalEl.textContent = formatCurrency(total);
    if (bakeryEl) bakeryEl.textContent = formatCurrency(bakeryTotal);
    if (restaurantEl) restaurantEl.textContent = formatCurrency(restaurantTotal);
}

function renderRevenueAdminTable(logs) {
    const tbody = document.getElementById('revenue-admin-table-body');
    if (!tbody) return;
    
    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No transactions found for selected filters.</td></tr>';
        return;
    }
    
    tbody.innerHTML = logs.map((log, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${log.billNo || 'N/A'}</td>
            <td>${log.source || 'N/A'}</td>
            <td>${log.branch || getCurrentBranch()}</td>
            <td>${log.items || 'N/A'}</td>
            <td>₹${parseFloat(log.price || 0).toFixed(2)}</td>
            <td>${formatRevenueDateTime(log)}</td>
        </tr>
    `).join('');
}

function formatRevenueDateTime(log) {
    if (log.timestamp) {
        const date = new Date(log.timestamp);
        return `${formatDate(date)} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    return log.date || 'N/A';
}

function renderRevenueChart(logs) {
    const canvas = document.getElementById('revenue-chart');
    if (!canvas) return;
    
    // Destroy existing chart
    if (revenueChart) {
        revenueChart.destroy();
    }
    
    // Group by date
    const dailyData = {};
    logs.forEach(log => {
        const date = formatDate(new Date(log.timestamp || log.date));
        if (!dailyData[date]) {
            dailyData[date] = { bakery: 0, restaurant: 0 };
        }
        if (log.source === 'Bakery') {
            dailyData[date].bakery += parseFloat(log.price || 0);
        } else if (log.source === 'Restaurant') {
            dailyData[date].restaurant += parseFloat(log.price || 0);
        }
    });
    
    const dates = Object.keys(dailyData).sort();
    const bakeryData = dates.map(date => dailyData[date].bakery);
    const restaurantData = dates.map(date => dailyData[date].restaurant);
    
    const ctx = canvas.getContext('2d');
    revenueChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Bakery Revenue',
                data: bakeryData,
                borderColor: '#e53935',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#e53935',
                pointBorderColor: '#e53935',
                tension: 0.3,
                fill: false
            }, {
                label: 'Restaurant Revenue',
                data: restaurantData,
                borderColor: '#ff8f00',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#ff8f00',
                pointBorderColor: '#ff8f00',
                tension: 0.3,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value.toFixed(0);
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

function renderTopSellers(logs) {
    const container = document.getElementById('top-sellers-list');
    if (!container) return;
    
    // Parse items from logs
    const itemCounts = {};
    logs.forEach(log => {
        if (log.items) {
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
    
    const topItems = Object.entries(itemCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
    
    if (topItems.length === 0) {
        container.innerHTML = '<p>No items found.</p>';
        return;
    }
    
    container.innerHTML = topItems.map((item, index) => `
        <div class="top-item">
            <span class="top-item-rank">#${index + 1}</span>
            <span class="top-item-name">${item.name}</span>
            <span class="top-item-count">${item.count} sold</span>
        </div>
    `).join('');
}

function setupRevenueExport() {
    const exportPdfBtn = document.getElementById('export-revenue-pdf');
    const exportXlsBtn = document.getElementById('export-revenue-xls');
    
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', exportRevenuePDF);
    }
    
    if (exportXlsBtn) {
        exportXlsBtn.addEventListener('click', exportRevenueXLS);
    }
}

function exportRevenuePDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    const titleEl = document.getElementById('revenue-filter-title');
    const title = titleEl ? titleEl.textContent : 'Revenue Report';
    
    doc.setFontSize(18);
    doc.text('Revenue Report', 14, 15);
    doc.setFontSize(12);
    doc.text(title, 14, 25);
    
    const total = filteredRevenueLogs.reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
    doc.text(`Total: ${formatCurrency(total)}`, 14, 35);
    
    const headers = ['Bill No', 'Source', 'Branch', 'Items', 'Amount', 'Date'];
    const data = filteredRevenueLogs.map(log => [
        log.billNo || 'N/A',
        log.source || 'N/A',
        log.branch || 'N/A',
        (log.items || 'N/A').substring(0, 30),
        formatCurrency(log.price || 0),
        formatDate(new Date(log.timestamp || log.date))
    ]);
    
    doc.autoTable({
        head: [headers],
        body: data,
        startY: 45,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [229, 57, 53] }
    });
    
    doc.save(`revenue-report-${new Date().toISOString().split('T')[0]}.pdf`);
}

function exportRevenueXLS() {
    const headers = ['Bill No', 'Source', 'Branch', 'Items', 'Amount', 'Date'];
    const rows = filteredRevenueLogs.map(log => ({
        'Bill No': log.billNo || 'N/A',
        'Source': log.source || 'N/A',
        'Branch': log.branch || 'N/A',
        'Items': log.items || 'N/A',
        'Amount': parseFloat(log.price || 0),
        'Date': formatDate(new Date(log.timestamp || log.date))
    }));
    
    exportDataToXLS(rows, headers, `revenue-report-${new Date().toISOString().split('T')[0]}.xlsx`);
}

function formatLogTime(log) {
    if (!log.timestamp) {
        return log.date;
    }
    const date = new Date(log.timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Export function for global access
window.initRevenue = initRevenue;
