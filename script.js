/* ============================================
   GOURMETHUB PREMIUM FOOD APP FUNCTIONALITY
   ============================================ */

// MENU DATA
const menuItems = [
    {
        id: 1,
        name: 'Classic Gourmet Burger',
        category: 'main',
        price: 18.99,
        image: 'images/1UKkluFGiVGT.jpg',
        description: 'Prime beef patty with caramelized onions, aged cheddar, and our secret sauce.'
    },
    {
        id: 2,
        name: 'Artisanal Pepperoni Pizza',
        category: 'main',
        price: 22.50,
        image: 'images/6fDRVm5Ezk4D.jpg',
        description: 'Hand-stretched dough, San Marzano tomatoes, and premium buffalo mozzarella.'
    },
    {
        id: 3,
        name: 'Mediterranean Pasta Salad',
        category: 'sides',
        price: 14.99,
        image: 'images/7uMvpxTOaZMU.jpg',
        description: 'Fresh fusilli with sun-dried tomatoes, kalamata olives, and feta cheese.'
    },
    {
        id: 4,
        name: 'Grilled Atlantic Salmon',
        category: 'main',
        price: 28.00,
        image: 'images/c5FusZEZ3CnF.jpg',
        description: 'Wild-caught salmon served with asparagus and a lemon-butter reduction.'
    },
    {
        id: 5,
        name: 'Truffle Parmesan Fries',
        category: 'sides',
        price: 9.50,
        image: 'images/6fDRVm5Ezk4D.jpg',
        description: 'Double-fried golden potatoes tossed in white truffle oil and aged parmesan.'
    },
    {
        id: 6,
        name: 'Chocolate Lava Cake',
        category: 'desserts',
        price: 12.00,
        image: 'images/1UKkluFGiVGT.jpg',
        description: 'Warm dark chocolate cake with a molten center, served with vanilla bean gelato.'
    }
];

// STATE
let cart = [];
let currentFilter = 'all';

// DOM ELEMENTS
const menuGrid = document.getElementById('menuGrid');
const filterBtns = document.querySelectorAll('.filter-btn');
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const emptyCart = document.getElementById('emptyCart');
const cartFooter = document.getElementById('cartFooter');
const continueBtn = document.getElementById('continueBtn');
const notification = document.getElementById('notification');
const contactForm = document.getElementById('contactForm');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    renderMenu();
    setupEventListeners();
    loadCart();
});

// EVENT LISTENERS
function setupEventListeners() {
    // Filtering
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderMenu();
        });
    });

    // Cart Modal
    cartBtn.addEventListener('click', openCart);
    closeCart.addEventListener('click', closeCartModal);
    continueBtn.addEventListener('click', closeCartModal);

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCartModal();
    });

    // Contact Form
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showNotification('Message sent successfully! We will contact you soon.');
            contactForm.reset();
        });
    }

    // Mobile Menu (Simple toggle)
    mobileMenuBtn.addEventListener('click', () => {
        const nav = document.querySelector('.nav-menu');
        nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
        if (nav.style.display === 'flex') {
            nav.style.flexDirection = 'column';
            nav.style.position = 'absolute';
            nav.style.top = '70px';
            nav.style.left = '0';
            nav.style.width = '100%';
            nav.style.background = '#fff';
            nav.style.padding = '20px';
            nav.style.boxShadow = '0 10px 10px rgba(0,0,0,0.1)';
        }
    });
}

// RENDER FUNCTIONS
function renderMenu() {
    const filtered = currentFilter === 'all' 
        ? menuItems 
        : menuItems.filter(item => item.category === currentFilter);

    menuGrid.innerHTML = filtered.map(item => `
        <div class="menu-card">
            <div class="menu-img">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="menu-info">
                <p class="menu-category">${item.category}</p>
                <h3 class="menu-name">${item.name}</h3>
                <p class="menu-desc">${item.description}</p>
                <div class="menu-footer">
                    <span class="menu-price">$${item.price.toFixed(2)}</span>
                    <button class="add-btn" onclick="addToCart(${item.id})">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCart() {
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '';
        emptyCart.style.display = 'block';
        cartFooter.style.display = 'none';
        return;
    }

    emptyCart.style.display = 'none';
    cartFooter.style.display = 'block';

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">$${item.price.toFixed(2)} x ${item.quantity}</p>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})" style="background:none; border:none; color:#e74c3c; cursor:pointer;">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `$${total.toFixed(2)}`;
}

// CART LOGIC
function addToCart(id) {
    const item = menuItems.find(i => i.id === id);
    const existing = cart.find(i => i.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...item, quantity: 1 });
    }

    updateCartUI();
    saveCart();
    showNotification(`${item.name} added to basket!`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
    saveCart();
    renderCart();
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = count;
}

function openCart() {
    renderCart();
    cartModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCartModal() {
    cartModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// UTILS
function showNotification(message) {
    notification.textContent = message;
    notification.style.display = 'block';
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

function saveCart() {
    localStorage.setItem('gourmetCart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('gourmetCart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
}
