/* ===========================================
   LIBRARY MANAGEMENT SYSTEM - MAIN JAVASCRIPT
   Handles authentication, navigation, and common functions
   =========================================== */

// ===========================================
// AUTHENTICATION CHECK
// Redirects to login if user is not authenticated
// ===========================================
// Check if user is logged in (except for login and index pages)
if (!sessionStorage.getItem('loggedIn') && 
    !window.location.pathname.includes('login.html') && 
    !window.location.pathname.includes('index.html')) {
    // User not logged in, redirect to login page
    window.location.href = 'login.html';
}

// ===========================================
// SET USER INFORMATION IN TOPBAR
// Displays user name and avatar initial
// ===========================================
if (sessionStorage.getItem('loggedIn')) {
    // Get stored user name or default to 'User'
    const userName = sessionStorage.getItem('userName') || 'User';
    
    // Get DOM elements for user name and avatar
    const userNameEl = document.getElementById('userName');
    const userAvatarEl = document.getElementById('userAvatar');
    
    // Update user name if element exists
    if (userNameEl) {
        userNameEl.textContent = userName;
    }
    
    // Update avatar with first letter of name (uppercase)
    if (userAvatarEl) {
        userAvatarEl.textContent = userName.charAt(0).toUpperCase();
    }
}

// ===========================================
// LOGOUT FUNCTION
// Clears session and redirects to login
// ===========================================
function logout() {
    // Clear all session storage data
    sessionStorage.clear();
    // Redirect to login page
    window.location.href = 'login.html';
}

// ===========================================
// SIDEBAR TOGGLE FUNCTION
// Collapses/expands sidebar navigation
// ===========================================
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        // Toggle 'collapsed' class to change sidebar width
        sidebar.classList.toggle('collapsed');
    }
}

// ===========================================
// MOBILE MENU TOGGLE
// Opens/closes sidebar on mobile devices
// ===========================================
const toggleBtn = document.querySelector('.toggle-btn');
if (toggleBtn) {
    toggleBtn.addEventListener('click', function() {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            // Toggle 'active' class for mobile sidebar visibility
            sidebar.classList.toggle('active');
        }
    });
}

// ===========================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// Enables smooth scrolling to page sections
// ===========================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault(); // Prevent default jump
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            // Smooth scroll to target element
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ===========================================
// FORM VALIDATION HELPER
// Validates required inputs in a form
// Parameters: formId (string) - ID of the form to validate
// Returns: boolean - true if all required fields are filled
// ===========================================
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    // Get all required input fields
    const inputs = form.querySelectorAll('input[required]');
    let isValid = true;
    
    // Check each required input
    inputs.forEach(input => {
        if (!input.value.trim()) {
            // Empty field - mark as invalid with red border
            input.style.borderColor = '#e74a3b';
            isValid = false;
        } else {
            // Valid field - reset border color
            input.style.borderColor = '#e0e0e0';
        }
    });
    
    return isValid;
}

// ===========================================
// SHOW ALERT MESSAGE
// Displays temporary alert message to user
// Parameters:
//   message (string) - Message text to display
//   type (string) - Alert type: 'success' or 'danger'
// ===========================================
function showAlert(message, type = 'success') {
    const alertDiv = document.getElementById('alertMessage');
    if (!alertDiv) return;
    
    // Determine alert styling based on type
    const alertClass = type === 'success' ? 'alert-success' : 'alert-danger';
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    
    // Create alert HTML
    alertDiv.innerHTML = `
        <div class="alert ${alertClass}">
            <i class="fas ${icon}"></i> ${message}
        </div>
    `;
    
    // Auto-hide alert after 5 seconds
    setTimeout(() => {
        alertDiv.innerHTML = '';
    }, 5000);
}

// ===========================================
// SEARCH FUNCTIONALITY SETUP
// Sets up live search filtering for data
// Parameters:
//   data (array) - Array of objects to search through
//   renderFunction (function) - Function to re-render filtered results
// ===========================================
function setupSearch(data, renderFunction) {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    
    // Listen for input changes
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        
        // Filter data by searching all object values
        const filtered = data.filter(item => {
            return Object.values(item).some(val => 
                String(val).toLowerCase().includes(searchTerm)
            );
        });
        
        // Re-render with filtered results
        renderFunction(filtered);
    });
}

// ===========================================
// FILTER FUNCTIONALITY SETUP
// Sets up dropdown filtering for data
// Parameters:
//   filterId (string) - ID of filter dropdown element
//   data (array) - Array of objects to filter
//   renderFunction (function) - Function to re-render filtered results
//   filterKey (string) - Object key to filter by
// ===========================================
function setupFilter(filterId, data, renderFunction, filterKey) {
    const filterSelect = document.getElementById(filterId);
    if (!filterSelect) return;
    
    // Listen for dropdown changes
    filterSelect.addEventListener('change', function(e) {
        const filterValue = e.target.value;
        
        // Filter data or show all if no value selected
        const filtered = filterValue 
            ? data.filter(item => item[filterKey] === filterValue)
            : data;
        
        // Re-render with filtered results
        renderFunction(filtered);
    });
}

// ===========================================
// FORMAT DATE
// Converts date string to readable format
// Parameters: dateString (string) - Date in ISO format
// Returns: string - Formatted date (e.g., "Jan 15, 2024")
// ===========================================
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// ===========================================
// CALCULATE DAYS DIFFERENCE
// Calculates difference between two dates
// Parameters:
//   date1 (string) - First date
//   date2 (string) - Second date
// Returns: number - Number of days difference
// ===========================================
function daysDifference(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000; // Milliseconds in one day
    const firstDate = new Date(date1);
    const secondDate = new Date(date2);
    
    // Calculate absolute difference in days
    return Math.round(Math.abs((firstDate - secondDate) / oneDay));
}

// ===========================================
// EXPORT DATA TO CSV
// Exports array of objects to CSV file
// Parameters:
//   data (array) - Array of objects to export
//   filename (string) - Name for downloaded file
// ===========================================
function exportToCSV(data, filename) {
    // Convert data to CSV format
    const csvContent = convertToCSV(data);
    
    // Create blob and download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    // Set link attributes and trigger download
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ===========================================
// CONVERT TO CSV HELPER
// Converts array of objects to CSV string
// Parameters: data (array) - Array of objects
// Returns: string - CSV formatted data
// ===========================================
function convertToCSV(data) {
    if (!data || data.length === 0) return '';
    
    // Get headers from first object keys
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Add header row
    csvRows.push(headers.join(','));
    
    // Add data rows
    for (const row of data) {
        const values = headers.map(header => {
            const val = row[header];
            // Wrap values in quotes for proper CSV formatting
            return `"${val}"`;
        });
        csvRows.push(values.join(','));
    }
    
    // Join all rows with newlines
    return csvRows.join('\n');
}

// ===========================================
// INITIALIZE TOOLTIPS
// Sets up hover tooltips for elements with title attribute
// ===========================================
function initTooltips() {
    const tooltipElements = document.querySelectorAll('[title]');
    
    tooltipElements.forEach(el => {
        // Show tooltip on mouse enter
        el.addEventListener('mouseenter', function() {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = this.getAttribute('title');
            document.body.appendChild(tooltip);
            
            // Position tooltip above element
            const rect = this.getBoundingClientRect();
            tooltip.style.top = (rect.top - tooltip.offsetHeight - 5) + 'px';
            tooltip.style.left = (rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2)) + 'px';
        });
        
        // Hide tooltip on mouse leave
        el.addEventListener('mouseleave', function() {
            const tooltip = document.querySelector('.tooltip');
            if (tooltip) {
                tooltip.remove();
            }
        });
    });
}

// ===========================================
// CONFIRM ACTION DIALOG
// Shows confirmation dialog before performing action
// Parameters:
//   message (string) - Confirmation message
//   callback (function) - Function to execute if confirmed
// ===========================================
function confirmAction(message, callback) {
    // Show browser confirm dialog
    if (confirm(message)) {
        callback(); // Execute callback if user confirms
    }
}

// ===========================================
// LOADING SPINNER
// Shows/hides loading spinner overlay
// ===========================================
function showLoading() {
    const loader = document.createElement('div');
    loader.id = 'loading-spinner';
    loader.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(loader);
}

function hideLoading() {
    const loader = document.getElementById('loading-spinner');
    if (loader) {
        loader.remove();
    }
}

// ===========================================
// PAGE INITIALIZATION
// Runs when DOM content is fully loaded
// ===========================================
document.addEventListener('DOMContentLoaded', function() {
    // Add fade-in animation to cards
    const cards = document.querySelectorAll('.stat-card, .member-card, .category-card, .chart-card');
    cards.forEach((card, index) => {
        // Set initial state (hidden and moved down)
        setTimeout(() => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'all 0.5s ease';
            
            // Animate to visible state with stagger effect
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 50);
        }, index * 50); // Stagger by 50ms per card
    });
    
    // Initialize tooltips
    initTooltips();
});

// ===========================================
// CLICK OUTSIDE SIDEBAR (MOBILE)
// Closes sidebar when clicking outside on mobile
// ===========================================
document.addEventListener('click', function(e) {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.querySelector('.toggle-btn');
    
    // Only on mobile screens (width <= 768px)
    if (sidebar && window.innerWidth <= 768) {
        // If click is outside sidebar and not on toggle button
        if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
            sidebar.classList.remove('active'); // Close sidebar
        }
    }
});