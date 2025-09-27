// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initializeNavigation();
    initializeCart();
    initializeCounters();
    initializeDonations();
    initializeScrollEffects();
});

// Navigation Functionality
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');

    // Toggle mobile menu
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on links
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Smooth scrolling for anchor links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const headerOffset = 80;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
}

// Shopping Cart Functionality
let cart = [];
let cartTotal = 0;

function initializeCart() {
    const cartToggle = document.getElementById('cart-toggle');
    const cartSidebar = document.getElementById('cart');
    const closeCart = document.getElementById('close-cart');
    const flavorButtons = document.querySelectorAll('.btn-flavor');
    const checkoutBtn = document.getElementById('checkout-btn');

    // Toggle cart sidebar
    cartToggle.addEventListener('click', function() {
        cartSidebar.classList.toggle('open');
    });

    closeCart.addEventListener('click', function() {
        cartSidebar.classList.remove('open');
    });

    // Close cart when clicking outside
    document.addEventListener('click', function(e) {
        if (!cartSidebar.contains(e.target) && !cartToggle.contains(e.target)) {
            cartSidebar.classList.remove('open');
        }
    });

    // Add items to cart
    flavorButtons.forEach(button => {
        button.addEventListener('click', function() {
            const flavor = this.getAttribute('data-flavor');
            const price = parseFloat(this.getAttribute('data-price'));
            
            addToCart(flavor, price);
            
            // Visual feedback
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });

    // Checkout functionality
    checkoutBtn.addEventListener('click', function() {
        if (cart.length > 0) {
            processCheckout();
        }
    });
}

function addToCart(flavor, price) {
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.flavor === flavor);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            flavor: flavor,
            price: price,
            quantity: 1
        });
    }
    
    updateCartDisplay();
    updateCartCounter();
    
    // Show success animation
    showNotification(`${flavor} added to cart!`);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
    updateCartCounter();
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal = 0;
    } else {
        let cartHTML = '';
        cartTotal = 0;
        
        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            cartTotal += itemTotal;
            
            cartHTML += `
                <div class="cart-item">
                    <div class="item-details">
                        <h4>${item.flavor}</h4>
                        <p>$${item.price.toFixed(2)} x ${item.quantity}</p>
                    </div>
                    <div class="item-controls">
                        <span class="item-total">$${itemTotal.toFixed(2)}</span>
                        <button class="remove-item" onclick="removeFromCart(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        cartItems.innerHTML = cartHTML;
    }
    
    cartTotalElement.textContent = cartTotal.toFixed(2);
}

function updateCartCounter() {
    const cartCount = document.getElementById('cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Show/hide cart counter
    if (totalItems > 0) {
        cartCount.style.display = 'flex';
    } else {
        cartCount.style.display = 'none';
    }
}

function processCheckout() {
    // Simulate checkout process
    showNotification('Processing your order...', 'info');
    
    setTimeout(() => {
        // Update stats
        updateStats();
        
        // Clear cart
        cart = [];
        updateCartDisplay();
        updateCartCounter();
        
        // Close cart
        document.getElementById('cart').classList.remove('open');
        
        // Show success message
        showNotification('Thank you for your purchase! Your support makes a difference!', 'success');
    }, 2000);
}

// Animated Counters
function initializeCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    const observerOptions = {
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                const duration = 2000; // 2 seconds
                
                animateCounter(counter, target, duration);
                observer.unobserve(counter);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target, duration) {
    const start = 0;
    const increment = target / (duration / 16); // 60fps
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

function updateStats() {
    // Update the stats when a purchase is made
    const raisedStat = document.querySelector('[data-target="2500"]');
    const scoopsStat = document.querySelector('[data-target="150"]');
    const familiesStat = document.querySelector('[data-target="25"]');
    
    if (raisedStat) {
        const currentValue = parseInt(raisedStat.textContent);
        const newValue = currentValue + cartTotal;
        raisedStat.textContent = Math.floor(newValue);
        raisedStat.setAttribute('data-target', Math.floor(newValue));
    }
    
    if (scoopsStat) {
        const currentValue = parseInt(scoopsStat.textContent);
        const scoopsAdded = cart.reduce((sum, item) => sum + item.quantity, 0);
        const newValue = currentValue + scoopsAdded;
        scoopsStat.textContent = newValue;
        scoopsStat.setAttribute('data-target', newValue);
    }
    
    if (familiesStat) {
        const currentValue = parseInt(familiesStat.textContent);
        const newFamilies = Math.floor(cartTotal / 10); // Every $10 helps 1 family
        const newValue = currentValue + newFamilies;
        familiesStat.textContent = newValue;
        familiesStat.setAttribute('data-target', newValue);
    }
}

// Donation Functionality
function initializeDonations() {
    const donationButtons = document.querySelectorAll('.donation-btn');
    const customAmountInput = document.getElementById('custom-amount');
    const donateCustomBtn = document.getElementById('donate-custom');
    
    // Preset donation amounts
    donationButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            donationButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            const amount = this.getAttribute('data-amount');
            processDonation(amount);
        });
    });
    
    // Custom donation amount
    donateCustomBtn.addEventListener('click', function() {
        const amount = customAmountInput.value;
        if (amount && amount > 0) {
            processDonation(amount);
            customAmountInput.value = '';
        } else {
            showNotification('Please enter a valid donation amount', 'error');
        }
    });
    
    // Enter key for custom donation
    customAmountInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            donateCustomBtn.click();
        }
    });
}

function processDonation(amount) {
    showNotification('Processing your donation...', 'info');
    
    setTimeout(() => {
        // Update stats
        const raisedStat = document.querySelector('[data-target="2500"]');
        if (raisedStat) {
            const currentValue = parseInt(raisedStat.textContent);
            const newValue = currentValue + parseInt(amount);
            raisedStat.textContent = newValue;
            raisedStat.setAttribute('data-target', newValue);
        }
        
        // Update families helped
        const familiesStat = document.querySelector('[data-target="25"]');
        if (familiesStat) {
            const currentValue = parseInt(familiesStat.textContent);
            const newFamilies = Math.floor(parseInt(amount) / 10);
            const newValue = currentValue + newFamilies;
            familiesStat.textContent = newValue;
            familiesStat.setAttribute('data-target', newValue);
        }
        
        showNotification(`Thank you for your generous $${amount} donation!`, 'success');
        
        // Remove active class from donation buttons
        document.querySelectorAll('.donation-btn').forEach(btn => btn.classList.remove('active'));
    }, 1500);
}

// Scroll Effects
function initializeScrollEffects() {
    // Header background on scroll
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = 'none';
        }
    });
    
    // Fade in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);
    
    // Observe elements for fade-in animation
    const elementsToAnimate = document.querySelectorAll('.flavor-card, .impact-card, .about-text, .section-header');
    elementsToAnimate.forEach(el => observer.observe(el));
}

// Notification System
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // Add styles for notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        z-index: 1002;
        min-width: 300px;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-check-circle';
    }
}

function getNotificationColor(type) {
    switch(type) {
        case 'success': return 'linear-gradient(135deg, #28a745, #20c997)';
        case 'error': return 'linear-gradient(135deg, #dc3545, #fd7e14)';
        case 'info': return 'linear-gradient(135deg, #17a2b8, #6610f2)';
        default: return 'linear-gradient(135deg, #28a745, #20c997)';
    }
}

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Initialize mobile menu toggle animation
function toggleMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const spans = hamburger.querySelectorAll('span');
    
    hamburger.classList.toggle('active');
    
    if (hamburger.classList.contains('active')) {
        spans[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
    } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
    }
}

// Add click event to hamburger for animation
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) {
        hamburger.addEventListener('click', toggleMobileMenu);
    }
});

// Preload animations
window.addEventListener('load', function() {
    document.body.style.opacity = '1';
    
    // Initialize any additional animations or effects
    const heroElements = document.querySelectorAll('.hero-content > *');
    heroElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            element.style.transition = 'all 0.6s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 200);
    });
});