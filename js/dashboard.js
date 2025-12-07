// Sales Report Logic

let salesLogs = [];
let latestFilteredLogs = [];

function initDashboard() {
    // Check if user is admin - managers shouldn't access this
    const userType = localStorage.getItem('jegan_user_type');
    if (userType !== 'admin') {
        // Redirect to home if manager tries to access
        if (typeof showTab === 'function') {
            showTab('home');
        }
        return;
    }
    
    salesLogs = getRevenueLogs();
    updateDailySalesCards();
    setupSalesReportListeners();
    const dateInput = document.getElementById('sales-date-filter');
    if (dateInput) {
        dateInput.value = formatDateForInput(new Date());
    }
    handleRangeChange();
    updateSalesFilterResult();
}

function setupSalesReportListeners() {
    const applyBtn = document.getElementById('sales-apply-filter');
    if (applyBtn) {
        applyBtn.addEventListener('click', updateSalesFilterResult);
    }

    const rangeSelect = document.getElementById('sales-range-filter');
    if (rangeSelect) {
        rangeSelect.addEventListener('change', handleRangeChange);
    }

    const exportPdfBtn = document.getElementById('export-dashboard-pdf');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', exportDashboardPDF);
    }

    const exportXlsBtn = document.getElementById('export-dashboard-xls');
    if (exportXlsBtn) {
        exportXlsBtn.addEventListener('click', exportDashboardXLS);
    }
}

function handleRangeChange() {
    const rangeSelect = document.getElementById('sales-range-filter');
    const dateInput = document.getElementById('sales-date-filter');
    if (!rangeSelect || !dateInput) return;

    const range = rangeSelect.value;
    const needsDate = range === 'daily' || range === 'custom';
    dateInput.disabled = !needsDate;
    if (!needsDate) {
        dateInput.value = '';
    }
}

function updateDailySalesCards() {
    const todayLogs = filterLogsByRange(salesLogs, getStartOfDay(new Date()), getEndOfDay(new Date()));
    const bakeryCard = document.getElementById('sales-daily-bakery');
    const restaurantCard = document.getElementById('sales-daily-restaurant');
    const totalCard = document.getElementById('sales-daily-total');

    const bakeryTotal = todayLogs.filter(log => log.source === 'Bakery')
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
    const restaurantTotal = todayLogs.filter(log => log.source === 'Restaurant')
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);

    if (bakeryCard) bakeryCard.textContent = formatCurrency(bakeryTotal);
    if (restaurantCard) restaurantCard.textContent = formatCurrency(restaurantTotal);
    if (totalCard) totalCard.textContent = formatCurrency(bakeryTotal + restaurantTotal);
}

function updateSalesFilterResult() {
    const sourceSelect = document.getElementById('sales-source-filter');
    const rangeSelect = document.getElementById('sales-range-filter');
    const dateInput = document.getElementById('sales-date-filter');
    const resultTitle = document.getElementById('sales-result-title');
    const resultAmount = document.getElementById('sales-result-amount');

    if (!sourceSelect || !rangeSelect || !resultAmount) return;

    const source = sourceSelect.value;
    const range = rangeSelect.value;
    const baseDate = dateInput && dateInput.value ? new Date(dateInput.value) : new Date();
    const { start, end, label } = getRangeBoundaries(range, baseDate);

    let filtered = filterLogsByRange(salesLogs, start, end);
    if (source !== 'Both') {
        filtered = filtered.filter(log => log.source === source);
    }

    latestFilteredLogs = filtered;

    const total = filtered.reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
    if (resultTitle) {
        resultTitle.textContent = `${source} ${label} Total`;
    }
    resultAmount.textContent = formatCurrency(total);
}

function getRangeBoundaries(range, baseDate) {
    const date = baseDate ? new Date(baseDate) : new Date();
    let start;
    let end;
    let label = '';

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
    const day = d.getDay(); // 0 (Sun) - 6 (Sat)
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

function filterLogsByRange(logs, start, end) {
    return logs.filter(log => {
        const time = log.timestamp ? new Date(log.timestamp).getTime() : new Date(log.date).getTime();
        return time >= start.getTime() && time <= end.getTime();
    });
}

function exportDashboardPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Sales Report', 14, 15);

    const total = latestFilteredLogs.reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
    const bakeryTotal = latestFilteredLogs
        .filter(log => log.source === 'Bakery')
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);
    const restaurantTotal = latestFilteredLogs
        .filter(log => log.source === 'Restaurant')
        .reduce((sum, log) => sum + parseFloat(log.price || 0), 0);

    let yPos = 30;
    doc.setFontSize(12);
    doc.text(`Filtered Total: ${formatCurrency(total)}`, 14, yPos);
    yPos += 10;
    doc.text(`Bakery Portion: ${formatCurrency(bakeryTotal)}`, 14, yPos);
    yPos += 10;
    doc.text(`Restaurant Portion: ${formatCurrency(restaurantTotal)}`, 14, yPos);
    yPos += 15;

    doc.setFontSize(14);
    doc.text('Transactions', 14, yPos);
    yPos += 10;

    const headers = ['Bill No', 'Source', 'Items', 'Amount', 'Date'];
    const data = latestFilteredLogs.map(log => [
        log.billNo,
        log.source,
        log.items,
        formatCurrency(log.price || 0),
        log.date
    ]);

    doc.autoTable({
        head: [headers],
        body: data,
        startY: yPos,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [229, 57, 53] }
    });

    doc.save('sales-report.pdf');
}

function exportDashboardXLS() {
    const headers = ['Bill No', 'Source', 'Items', 'Amount', 'Date'];
    const rows = latestFilteredLogs.map(log => ({
        'Bill No': log.billNo,
        'Source': log.source,
        'Items': log.items,
        'Amount': parseFloat(log.price || 0),
        'Date': log.date
    }));

    exportDataToXLS(rows, headers, 'sales-report.xlsx');
}

// Export function for global access
window.initDashboard = initDashboard;

