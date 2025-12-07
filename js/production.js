// Production Entry Management

let productionEntries = [];
let editingEntryId = null;

function initProduction() {
    loadProductionEntries();
    renderProductionTable();
    setupProductionEventListeners();
}

function setupProductionEventListeners() {
    // Add entry button
    const addBtn = document.getElementById('add-production-entry');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            openProductionModal();
        });
    }
    
    // Modal close
    const closeModal = document.getElementById('close-production-modal');
    const cancelBtn = document.getElementById('cancel-production');
    const modal = document.getElementById('production-modal');
    
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            closeProductionModal();
        });
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            closeProductionModal();
        });
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeProductionModal();
            }
        });
    }
    
    // Form submit
    const form = document.getElementById('production-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveProductionEntry();
        });
    }
    
    // Export buttons
    const exportPdfBtn = document.getElementById('export-production-pdf');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', () => {
            exportProductionPDF();
        });
    }
    
    const exportXlsBtn = document.getElementById('export-production-xls');
    if (exportXlsBtn) {
        exportXlsBtn.addEventListener('click', () => {
            exportProductionXLS();
        });
    }
}

function loadProductionEntries() {
    productionEntries = getBranchData('production_entries', []);
}

function saveProductionEntries() {
    setBranchData('production_entries', productionEntries);
    renderProductionTable();
}

function renderProductionTable() {
    const tbody = document.getElementById('production-table-body');
    if (!tbody) return;
    
    if (productionEntries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No entries found. Click "Add Entry" to add one.</td></tr>';
        return;
    }
    
    tbody.innerHTML = productionEntries.map((entry, index) => {
        const estimatedSales = (entry.quantity * entry.avgPrice).toFixed(2);
        return `
            <tr>
                <td>${index + 1}</td>
                <td>${entry.itemName}</td>
                <td>${entry.date}</td>
                <td>${entry.quantity} kg</td>
                <td>₹${entry.avgPrice}</td>
                <td>₹${estimatedSales}</td>
                <td>
                    <button class="btn btn-secondary" onclick="editProductionEntry(${entry.id})" style="padding:0.25rem 0.5rem;font-size:0.9rem;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteProductionEntry(${entry.id})" style="padding:0.25rem 0.5rem;font-size:0.9rem;">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function openProductionModal(entryId = null) {
    editingEntryId = entryId;
    const modal = document.getElementById('production-modal');
    const form = document.getElementById('production-form');
    const title = document.getElementById('production-modal-title');
    
    if (!modal || !form) return;
    
    if (entryId) {
        const entry = productionEntries.find(e => e.id === entryId);
        if (entry) {
            document.getElementById('production-entry-id').value = entry.id;
            document.getElementById('production-item-name').value = entry.itemName;
            document.getElementById('production-date').value = entry.date;
            document.getElementById('production-quantity').value = entry.quantity;
            document.getElementById('production-avg-price').value = entry.avgPrice;
            if (title) title.textContent = 'Edit Production Entry';
        }
    } else {
        form.reset();
        document.getElementById('production-entry-id').value = '';
        document.getElementById('production-date').value = formatDateForInput();
        if (title) title.textContent = 'Add Production Entry';
    }
    
    modal.classList.remove('hidden');
}

function closeProductionModal() {
    const modal = document.getElementById('production-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
    editingEntryId = null;
}

function saveProductionEntry() {
    const id = document.getElementById('production-entry-id').value;
    const itemName = document.getElementById('production-item-name').value;
    const date = document.getElementById('production-date').value;
    const quantity = parseFloat(document.getElementById('production-quantity').value);
    const avgPrice = parseFloat(document.getElementById('production-avg-price').value);
    
    if (!itemName || !date || !quantity || !avgPrice) {
        alert('Please fill all fields');
        return;
    }
    
    if (id) {
        // Edit existing
        const index = productionEntries.findIndex(e => e.id === parseInt(id));
        if (index !== -1) {
            productionEntries[index] = {
                id: parseInt(id),
                itemName,
                date,
                quantity,
                avgPrice
            };
        }
    } else {
        // Add new
        const newId = productionEntries.length > 0 
            ? Math.max(...productionEntries.map(e => e.id)) + 1 
            : 1;
        productionEntries.push({
            id: newId,
            itemName,
            date,
            quantity,
            avgPrice
        });
    }
    
    saveProductionEntries();
    closeProductionModal();
    showNotification('Production entry saved', 'success');
}

function editProductionEntry(entryId) {
    openProductionModal(entryId);
}

function deleteProductionEntry(entryId) {
    if (confirm('Delete this entry?')) {
        productionEntries = productionEntries.filter(e => e.id !== entryId);
        saveProductionEntries();
        showNotification('Entry deleted', 'success');
    }
}

function exportProductionPDF() {
    const headers = ['S.No', 'Item Name', 'Date', 'Quantity (kg)', 'Avg ₹/kg', 'Estimated Sales ₹'];
    const data = productionEntries.map((entry, index) => ({
        'S.No': index + 1,
        'Item Name': entry.itemName,
        'Date': entry.date,
        'Quantity (kg)': `${entry.quantity} kg`,
        'Avg ₹/kg': `₹${entry.avgPrice}`,
        'Estimated Sales ₹': `₹${(entry.quantity * entry.avgPrice).toFixed(2)}`
    }));
    
    exportDataToPDF(data, headers, 'production-entries.pdf', 'Production Entries');
}

function exportProductionXLS() {
    const headers = ['S.No', 'Item Name', 'Date', 'Quantity (kg)', 'Avg ₹/kg', 'Estimated Sales ₹'];
    const data = productionEntries.map((entry, index) => ({
        'S.No': index + 1,
        'Item Name': entry.itemName,
        'Date': entry.date,
        'Quantity (kg)': entry.quantity,
        'Avg ₹/kg': entry.avgPrice,
        'Estimated Sales ₹': (entry.quantity * entry.avgPrice).toFixed(2)
    }));
    
    exportDataToXLS(data, headers, 'production-entries.xlsx');
}

// Export functions for global access
window.initProduction = initProduction;
window.editProductionEntry = editProductionEntry;
window.deleteProductionEntry = deleteProductionEntry;

