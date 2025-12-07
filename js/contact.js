// Contact Page Functionality

const BRANCH_LOCATIONS = {
    'Manaparai': {
        lat: 10.5731,
        lng: 78.3676,
        address: 'Manaparai, Trichy, Tamil Nadu'
    },
    'Trichy': {
        lat: 10.7905,
        lng: 78.7047,
        address: 'Neruji Nagar, Pothamettupatti-621306, Trichy, Tamil Nadu'
    },
    'Madurai': {
        lat: 9.9252,
        lng: 78.1198,
        address: 'Madurai, Tamil Nadu'
    }
};

function initContact() {
    setupContactForm();
    setupBranchSelector();
    updateContactMap();
}

function setupContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleContactSubmit();
    });
}

function setupBranchSelector() {
    const branchSelector = document.getElementById('contact-branch-selector');
    if (!branchSelector) return;
    
    // Set current branch as default
    const currentBranch = getCurrentBranch();
    branchSelector.value = currentBranch;
    
    branchSelector.addEventListener('change', (e) => {
        updateContactMap(e.target.value);
    });
}

function updateContactMap(branch = null) {
    const branchToUse = branch || getCurrentBranch();
    const location = BRANCH_LOCATIONS[branchToUse] || BRANCH_LOCATIONS['Trichy'];
    const mapIframe = document.getElementById('contact-map');
    
    if (mapIframe) {
        // Update map with new coordinates
        const embedUrl = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3929.1234567890123!2d${location.lng}!3d${location.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTDCsDA3JzI0LjQiTiA3OMKwMDcnMjQuNCJF!5e0!3m2!1sen!2sin!4v1234567890123!5m2!1sen!2sin`;
        mapIframe.src = embedUrl;
    }
    
    // Update address display
    const addressElement = document.querySelector('.contact-info p:last-of-type');
    if (addressElement && location.address) {
        addressElement.innerHTML = location.address.replace(/\n/g, '<br>');
    }
}

function handleContactSubmit() {
    const name = document.getElementById('contact-name').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();
    
    // Validation
    if (!name || !phone || !message) {
        alert('Please fill all required fields');
        return;
    }
    
    if (!validatePhone(phone)) {
        alert('Please enter a valid 10-digit phone number');
        return;
    }
    
    if (email && !validateEmail(email)) {
        alert('Please enter a valid email address');
        return;
    }
    
    // Save to branch-specific storage
    const contacts = getBranchData('contact_messages', []);
    contacts.push({
        name,
        phone,
        email,
        message,
        branch: getCurrentBranch(),
        date: new Date().toISOString()
    });
    setBranchData('contact_messages', contacts);
    
    // Show success message
    showNotification('Thank you! Your message has been received.', 'success');
    
    // Reset form
    document.getElementById('contact-form').reset();
}

// Export function for global access
window.initContact = initContact;

