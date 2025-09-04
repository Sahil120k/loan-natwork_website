
// State management
let currentUser = null;
let isLoggedIn = false;

// DOM Elements
const landingPage = document.getElementById('landingPage');
const dashboardPage = document.getElementById('dashboardPage');
const applyModal = document.getElementById('applyModal');
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is already logged in (from localStorage)
  checkLoginStatus();
  
  // Initialize event listeners
  initializeEventListeners();
  
  // Show landing page by default
  showLandingPage();
});

// Check login status
function checkLoginStatus() {
  const savedUser = localStorage.getItem('loanNetworkUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    isLoggedIn = true;
  }
}

// Initialize all event listeners
function initializeEventListeners() {
  // Apply now buttons
  const applyButtons = document.querySelectorAll('.apply-now-btn');
  applyButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      const product = this.getAttribute('data-product');
      openApplyModal(product);
    });
  });

  // Login/Signup buttons
  document.getElementById('loginBtn')?.addEventListener('click', () => openLoginModal());
  document.getElementById('signupBtn')?.addEventListener('click', () => openSignupModal());

  // Modal close buttons
  document.getElementById('closeApplyModal')?.addEventListener('click', () => closeModal(applyModal));
  document.getElementById('closeLoginModal')?.addEventListener('click', () => closeModal(loginModal));
  document.getElementById('closeSignupModal')?.addEventListener('click', () => closeModal(signupModal));

  // Modal switching
  document.getElementById('showSignupFromLogin')?.addEventListener('click', (e) => {
    e.preventDefault();
    closeModal(loginModal);
    openSignupModal();
  });

  document.getElementById('showLoginFromSignup')?.addEventListener('click', (e) => {
    e.preventDefault();
    closeModal(signupModal);
    openLoginModal();
  });

  // Form submissions
  document.getElementById('applyForm')?.addEventListener('submit', handleApplySubmission);
  document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
  document.getElementById('signupForm')?.addEventListener('submit', handleSignup);

  // Password toggle buttons
  document.getElementById('togglePassword')?.addEventListener('click', () => togglePasswordVisibility('loginPassword', 'togglePassword'));
  document.getElementById('toggleSignupPassword')?.addEventListener('click', () => togglePasswordVisibility('signupPassword', 'toggleSignupPassword'));

  // Profile dropdown
  document.getElementById('profileBtn')?.addEventListener('click', toggleProfileMenu);
  document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);

  // Sidebar toggle
  document.getElementById('sidebarToggle')?.addEventListener('click', toggleSidebar);

  // Close modals when clicking outside
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
      closeModal(e.target);
    }
  });

  // Close profile menu when clicking outside
  document.addEventListener('click', function(e) {
    const profileDropdown = document.querySelector('.profile-dropdown');
    const profileMenu = document.getElementById('profileMenu');
    
    if (profileDropdown && !profileDropdown.contains(e.target)) {
      profileMenu?.classList.remove('active');
    }
  });
}

// Page navigation
function showLandingPage() {
  landingPage.style.display = 'block';
  dashboardPage.style.display = 'none';
  document.body.classList.remove('dashboard-mode');
}

function showDashboard() {
  landingPage.style.display = 'none';
  dashboardPage.style.display = 'block';
  document.body.classList.add('dashboard-mode');
  
  // Update welcome message with user name
  if (currentUser) {
    const welcomeName = document.getElementById('welcomeName');
    const profileName = document.getElementById('profileName');
    const profileImage = document.getElementById('profileImage');
    
    if (welcomeName) welcomeName.textContent = currentUser.firstName;
    if (profileName) profileName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    if (profileImage) {
      profileImage.src = `https://via.placeholder.com/32x32/4FC3F7/ffffff?text=${currentUser.firstName.charAt(0)}${currentUser.lastName.charAt(0)}`;
    }
  }
}

// Modal functions
function openApplyModal(product = '') {
  const productSelect = document.getElementById('productSelect');
  if (productSelect && product) {
    productSelect.value = product;
  }
  showModal(applyModal);
}

function openLoginModal() {
  showModal(loginModal);
}

function openSignupModal() {
  showModal(signupModal);
}

function showModal(modal) {
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modal) {
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
}

// Form handlers
function handleApplySubmission(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const applicationData = {
    product: document.getElementById('productSelect').value,
    name: document.getElementById('applicantName').value,
    phone: document.getElementById('phoneNumber').value,
    email: document.getElementById('emailAddress').value,
    timestamp: new Date().toISOString()
  };

  // Simulate API call
  showNotification('Application submitted successfully! We\'ll reach out within 1 business day.', 'success');
  
  // Save to localStorage (in real app, this would be sent to server)
  const applications = JSON.parse(localStorage.getItem('loanApplications') || '[]');
  applications.push(applicationData);
  localStorage.setItem('loanApplications', JSON.stringify(applications));
  
  // Close modal and reset form
  closeModal(applyModal);
  e.target.reset();
}

function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  // Simulate login validation (in real app, this would call an API)
  if (email && password) {
    // Create user object
    currentUser = {
      id: Date.now(),
      email: email,
      firstName: 'Rahul',
      lastName: 'Pandey',
      loginTime: new Date().toISOString()
    };
    
    // Save to localStorage
    localStorage.setItem('loanNetworkUser', JSON.stringify(currentUser));
    isLoggedIn = true;
    
    // Close modal and show dashboard
    closeModal(loginModal);
    showDashboard();
    showNotification('Login successful! Welcome back.', 'success');
  } else {
    showNotification('Please enter valid credentials.', 'error');
  }
}

function handleSignup(e) {
  e.preventDefault();
  
  const firstName = document.getElementById('signupFirstName').value;
  const lastName = document.getElementById('signupLastName').value;
  const email = document.getElementById('signupEmail').value;
  const phone = document.getElementById('signupPhone').value;
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const agreeTerms = document.getElementById('agreeTerms').checked;
  
  // Validation
  if (!firstName || !lastName || !email || !phone || !password) {
    showNotification('Please fill in all required fields.', 'error');
    return;
  }
  
  if (password !== confirmPassword) {
    showNotification('Passwords do not match.', 'error');
    return;
  }
  
  if (!agreeTerms) {
    showNotification('Please agree to the Terms of Service and Privacy Policy.', 'error');
    return;
  }
  
  // Create user object
  currentUser = {
    id: Date.now(),
    firstName: firstName,
    lastName: lastName,
    email: email,
    phone: phone,
    signupTime: new Date().toISOString()
  };
  
  // Save to localStorage
  localStorage.setItem('loanNetworkUser', JSON.stringify(currentUser));
  isLoggedIn = true;
  
  // Close modal and show dashboard
  closeModal(signupModal);
  showDashboard();
  showNotification('Account created successfully! Welcome to Loan Network.', 'success');
}

function handleLogout() {
  currentUser = null;
  isLoggedIn = false;
  localStorage.removeItem('loanNetworkUser');
  
  showLandingPage();
  showNotification('You have been logged out successfully.', 'info');
}

// Utility functions
function togglePasswordVisibility(inputId, buttonId) {
  const input = document.getElementById(inputId);
  const button = document.getElementById(buttonId);
  const icon = button.querySelector('i');
  
  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.remove('fa-eye');
    icon.classList.add('fa-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.remove('fa-eye-slash');
    icon.classList.add('fa-eye');
  }
}

function toggleProfileMenu() {
  const profileMenu = document.getElementById('profileMenu');
  profileMenu?.classList.toggle('active');
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar?.classList.toggle('open');
}

function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <span>${message}</span>
      <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `;
  
  // Add notification styles if not already present
  if (!document.querySelector('.notification-styles')) {
    const styles = document.createElement('style');
    styles.className = 'notification-styles';
    styles.textContent = `
      .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        padding: 16px;
        max-width: 400px;
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        border-left: 4px solid #3b82f6;
      }
      .notification-success { border-left-color: #10b981; }
      .notification-error { border-left-color: #ef4444; }
      .notification-warning { border-left-color: #f59e0b; }
      .notification-info { border-left-color: #3b82f6; }
      .notification-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .notification-close {
        background: none;
        border: none;
        cursor: pointer;
        color: #6b7280;
        padding: 4px;
        border-radius: 4px;
      }
      .notification-close:hover {
        background: #f3f4f6;
        color: #374151;
      }
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(styles);
  }
  
  // Add to page
  document.body.appendChild(notification);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove();
    }
  }, 5000);
}

// Smooth scrolling for anchor links
document.addEventListener('click', function(e) {
  if (e.target.tagName === 'A' && e.target.getAttribute('href')?.startsWith('#')) {
    e.preventDefault();
    const targetId = e.target.getAttribute('href').substring(1);
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }
});

// Handle responsive navigation
function handleResize() {
  const isMobile = window.innerWidth <= 1024;
  const sidebar = document.getElementById('sidebar');
  
  if (isMobile && sidebar) {
    sidebar.classList.remove('open');
  }
}

window.addEventListener('resize', handleResize);

// Form validation helpers
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePhone(phone) {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\s+/g, ''));
}

// Add real-time form validation
document.addEventListener('input', function(e) {
  if (e.target.type === 'email') {
    const isValid = validateEmail(e.target.value);
    e.target.style.borderColor = e.target.value ? (isValid ? '#10b981' : '#ef4444') : '';
  }
  
  if (e.target.type === 'tel') {
    const isValid = validatePhone(e.target.value);
    e.target.style.borderColor = e.target.value ? (isValid ? '#10b981' : '#ef4444') : '';
  }
  
  if (e.target.id === 'confirmPassword') {
    const password = document.getElementById('signupPassword')?.value;
    const isValid = e.target.value === password;
    e.target.style.borderColor = e.target.value ? (isValid ? '#10b981' : '#ef4444') : '';
  }
});

// Auto-login demo user for testing
function createDemoUser() {
  const demoUser = {
    id: 'demo-user',
    firstName: 'Rahul',
    lastName: 'Pandey',
    email: 'demo@loannetwork.com',
    phone: '+91 98765 43210',
    isDemo: true
  };
  
  currentUser = demoUser;
  isLoggedIn = true;
  localStorage.setItem('loanNetworkUser', JSON.stringify(demoUser));
  showDashboard();
  showNotification('Demo mode activated! Explore the dashboard.', 'info');
}

// Add demo button (for testing purposes)
if (window.location.hostname === 'localhost' || window.location.hostname.includes('replit')) {
  setTimeout(() => {
    const demoButton = document.createElement('button');
    demoButton.textContent = 'Demo Login';
    demoButton.className = 'btn-outline';
    demoButton.style.position = 'fixed';
    demoButton.style.bottom = '20px';
    demoButton.style.left = '20px';
    demoButton.style.zIndex = '9999';
    demoButton.onclick = createDemoUser;
    document.body.appendChild(demoButton);
  }, 1000);
}
