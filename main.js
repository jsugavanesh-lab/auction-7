// AuctionHub Main JavaScript

// Theme Toggle
document.getElementById("themeToggle").onclick = function () {
  document.body.classList.toggle("dark-mode");
  
  // Save theme preference to localStorage
  if (document.body.classList.contains("dark-mode")) {
    localStorage.setItem("theme", "dark");
    this.innerHTML = '<i class="bi bi-sun"></i>';
  } else {
    localStorage.setItem("theme", "light");
    this.innerHTML = '<i class="bi bi-moon"></i>';
  }
};

// Load saved theme on page load
document.addEventListener('DOMContentLoaded', function() {
  const savedTheme = localStorage.getItem('theme');
  const themeToggle = document.getElementById('themeToggle');
  
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    if (themeToggle) {
      themeToggle.innerHTML = '<i class="bi bi-sun"></i>';
    }
  }
});

// RTL Support
function toggleRTL() {
  const html = document.documentElement;
  if (html.getAttribute('dir') === 'rtl') {
    html.setAttribute('dir', 'ltr');
    localStorage.setItem('rtl', 'false');
  } else {
    html.setAttribute('dir', 'rtl');
    localStorage.setItem('rtl', 'true');
  }
}

// Load RTL preference on page load
document.addEventListener('DOMContentLoaded', function() {
  const savedRTL = localStorage.getItem('rtl');
  if (savedRTL === 'true') {
    document.documentElement.setAttribute('dir', 'rtl');
  }
});

// Countdown Timer Function
function startCountdown(elementId, endTime) {
  const countdownElement = document.getElementById(elementId);
  
  if (!countdownElement) return;
  
  const timer = setInterval(function() {
    const now = new Date().getTime();
    const distance = endTime - now;
    
    // Time calculations
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    
    // Display the result
    countdownElement.innerHTML = days + "d " + hours + "h " + minutes + "m " + seconds + "s";
    
    // If the count down is finished
    if (distance < 0) {
      clearInterval(timer);
      countdownElement.innerHTML = "EXPIRED";
      countdownElement.style.color = "#dc3545";
    }
  }, 1000);
}

// Search Functionality
function performSearch() {
  const searchInput = document.getElementById('searchInput');
  const searchTerm = searchInput.value.toLowerCase();
  
  if (searchTerm.trim() === '') {
    alert('Please enter a search term');
    return;
  }
  
  // Redirect to search results page (or filter current page)
  window.location.href = `search.html?q=${encodeURIComponent(searchTerm)}`;
}

// Bid Functionality
function placeBid(auctionId) {
  const bidAmount = document.getElementById(`bidAmount-${auctionId}`);
  const currentBid = document.getElementById(`currentBid-${auctionId}`);
  
  if (!bidAmount || !currentBid) {
    alert('Bid elements not found');
    return;
  }
  
  const bidValue = parseFloat(bidAmount.value);
  const currentBidValue = parseFloat(currentBid.textContent.replace('$', ''));
  
  if (isNaN(bidValue) || bidValue <= currentBidValue) {
    alert('Please enter a valid bid amount higher than the current bid');
    return;
  }
  
  // Simulate bid placement
  currentBid.textContent = '$' + bidValue.toFixed(2);
  bidAmount.value = '';
  
  // Show success message
  showNotification('Bid placed successfully!', 'success');
  
  // Add to bid history
  addToBidHistory(auctionId, bidValue);
}

// Add to Bid History
function addToBidHistory(auctionId, bidAmount) {
  const bidHistory = document.getElementById(`bidHistory-${auctionId}`);
  if (!bidHistory) return;
  
  const now = new Date();
  const timeString = now.toLocaleString();
  
  const bidEntry = document.createElement('div');
  bidEntry.className = 'bid-entry';
  bidEntry.innerHTML = `
    <div class="bid-amount">$${bidAmount.toFixed(2)}</div>
    <div class="bid-time">${timeString}</div>
    <div class="bid-user">You</div>
  `;
  
  bidHistory.insertBefore(bidEntry, bidHistory.firstChild);
}

// Notification System
function showNotification(message, type = 'info') {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll('.notification');
  existingNotifications.forEach(notif => notif.remove());
  
  // Create new notification
  const notification = document.createElement('div');
  notification.className = `notification alert alert-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    min-width: 300px;
    padding: 15px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    animation: slideIn 0.3s ease-out;
  `;
  
  document.body.appendChild(notification);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

// Form Validation
function validateForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return false;
  
  const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
  let isValid = true;
  
  inputs.forEach(input => {
    if (!input.value.trim()) {
      input.classList.add('error');
      isValid = false;
    } else {
      input.classList.remove('error');
    }
    
    // Email validation
    if (input.type === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(input.value)) {
        input.classList.add('error');
        isValid = false;
      }
    }
  });
  
  if (!isValid) {
    showNotification('Please fill in all required fields correctly', 'error');
  }
  
  return isValid;
}

// AJAX Request Helper
function makeRequest(url, method = 'GET', data = null) {
  return fetch(url, {
    method: method,
    headers: {
      'Content-Type': 'application/json',
    },
    body: data ? JSON.stringify(data) : null
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return response.json();
  });
}

// Load Auction Data
function loadAuctionData(auctionId) {
  makeRequest(`/api/auctions/${auctionId}`)
    .then(data => {
      updateAuctionDisplay(data);
    })
    .catch(error => {
      console.error('Error loading auction data:', error);
      showNotification('Failed to load auction data', 'error');
    });
}

// Update Auction Display
function updateAuctionDisplay(auctionData) {
  const titleElement = document.getElementById('auction-title');
  const priceElement = document.getElementById('auction-price');
  const descriptionElement = document.getElementById('auction-description');
  
  if (titleElement) titleElement.textContent = auctionData.title;
  if (priceElement) priceElement.textContent = `$${auctionData.currentBid}`;
  if (descriptionElement) descriptionElement.textContent = auctionData.description;
  
  // Start countdown if auction is active
  if (auctionData.endTime) {
    startCountdown('auction-timer', new Date(auctionData.endTime).getTime());
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  // Initialize all countdown timers
  const countdownElements = document.querySelectorAll('[data-countdown]');
  countdownElements.forEach(element => {
    const endTime = new Date(element.getAttribute('data-countdown')).getTime();
    startCountdown(element.id, endTime);
  });
  
  // Add form validation to all forms
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      if (!validateForm(form.id)) {
        e.preventDefault();
      }
    });
  });
});

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
  
  .input.error {
    border-color: #dc3545 !important;
    box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25) !important;
  }
  
  .bid-entry {
    padding: 10px;
    border-bottom: 1px solid #e0e0e0;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .bid-amount {
    font-weight: bold;
    color: var(--primary);
  }
  
  .bid-time {
    color: var(--secondary);
    font-size: 0.9rem;
  }
  
  .bid-user {
    color: var(--secondary);
    font-size: 0.9rem;
  }
`;
document.head.appendChild(style);

// Search functionality
function performSearch() {
  const searchInput = document.getElementById('searchInput');
  const searchTerm = searchInput.value.trim();
  
  if (searchTerm) {
    console.log('Searching for:', searchTerm);
    // Add loading state
    const searchButton = event.target;
    searchButton.classList.add('loading');
    searchButton.innerHTML = '<i class="bi bi-search"></i> Searching...';
    
    // Simulate search
    setTimeout(() => {
      searchButton.classList.remove('loading');
      searchButton.innerHTML = 'Search';
      alert(`Search results for: ${searchTerm}`);
    }, 1500);
  }
}

// Mobile Menu Toggle
function toggleMobileMenu() {
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
  
  if (mobileMenu && mobileMenuOverlay) {
    mobileMenu.classList.toggle('active');
    mobileMenuOverlay.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    if (mobileMenu.classList.contains('active')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }
}

// Mobile Theme Toggle
document.addEventListener('DOMContentLoaded', function() {
  const mobileThemeToggle = document.getElementById('mobileThemeToggle');
  const themeToggle = document.getElementById('themeToggle');
  
  if (mobileThemeToggle) {
    mobileThemeToggle.onclick = function() {
      document.body.classList.toggle("dark-mode");
      
      // Update both toggle buttons
      if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("theme", "dark");
        if (themeToggle) themeToggle.innerHTML = '<i class="bi bi-sun"></i>';
        this.innerHTML = '<i class="bi bi-sun"></i> Light Mode';
      } else {
        localStorage.setItem("theme", "light");
        if (themeToggle) themeToggle.innerHTML = '<i class="bi bi-moon"></i>';
        this.innerHTML = '<i class="bi bi-moon"></i> Dark Mode';
      }
    };
    
    // Set initial state
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      mobileThemeToggle.innerHTML = '<i class="bi bi-sun"></i> Light Mode';
    }
  }
});

// Touch-friendly enhancements
document.addEventListener('DOMContentLoaded', function() {
  // Add ripple effect to buttons
  const buttons = document.querySelectorAll('.btn, .nav-link');
  buttons.forEach(button => {
    button.addEventListener('touchstart', function(e) {
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      this.appendChild(ripple);
      
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.touches[0].clientX - rect.left - size / 2;
      const y = e.touches[0].clientY - rect.top - size / 2;
      
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      
      setTimeout(() => ripple.remove(), 600);
    });
  });
  
  // Handle mobile menu close on escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      const mobileMenu = document.getElementById('mobileMenu');
      const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
      
      if (mobileMenu && mobileMenu.classList.contains('active')) {
        toggleMobileMenu();
      }
    }
  });
});
