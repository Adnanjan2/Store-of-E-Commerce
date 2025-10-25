
        let allProducts = [];
        let currentProduct = null;
        let cart = [];

    // Currency conversion (USD -> PKR)
    // Assumption: using a fixed exchange rate for demo. Change USD_TO_PKR as needed or replace with a live fetch.
    const USD_TO_PKR = 280; // 1 USD = 280 PKR (example rate)
    const CURRENCY_LABEL = 'PKR';
    function toPKR(usd) { return Number(usd) * USD_TO_PKR; }
    function formatPrice(usd) { return `${CURRENCY_LABEL} ${toPKR(usd).toFixed(2)}`; }

        // Load data on page load
        window.addEventListener('DOMContentLoaded', () => {
            // Check if required elements exist
            const requiredIds = [
                'productsGrid', 'categoryFilter', 'priceRange', 'priceValue',
                'cartCount', 'cartList', 'emptyCart', 'cartItems',
                'subtotal', 'tax', 'total', 'orderItems',
                'checkoutSubtotal', 'checkoutTax', 'checkoutTotal',
                'checkoutForm', 'loading', 'modalTitle', 'modalImage',
                'modalDescription', 'modalPrice', 'productModal'
            ];
            requiredIds.forEach(id => {
                if (!document.getElementById(id)) {
                    console.warn(`Missing element with id: ${id}`);
                }
            });

            loadCart();
            fetchProducts();
            updateCartCount();
            showSection('products');
            // initialize price range label in PKR
            const pr = document.getElementById('priceRange');
            const pv = document.getElementById('priceValue');
            if (pr && pv) pv.textContent = `0-${formatPrice(Number(pr.value))}`;

            // Filter icon toggle logic (ensure works after DOMContentLoaded)
            const btn = document.getElementById('filterToggleBtn');
            const panel = document.getElementById('filtersPanel');
            if (btn && panel) {
                btn.addEventListener('click', () => {
                    panel.classList.toggle('hidden');
                    const isExpanded = btn.getAttribute('aria-expanded') === 'true';
                    btn.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
                });
            }

            // Category filter event
            const categoryFilter = document.getElementById('categoryFilter');
            if (categoryFilter) {
                categoryFilter.addEventListener('change', displayProducts);
            }

            // Price range filter event
            if (pr) {
                pr.addEventListener('input', (e) => {
                    if (pv) pv.textContent = `0-${formatPrice(Number(e.target.value))}`;
                    displayProducts();
                });
            }
        });

        function showSection(sectionId) {
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(sectionId).classList.add('active');
            
            if (sectionId === 'cart') {
                displayCart();
            } else if (sectionId === 'checkout') {
                updateOrderSummary();
            }
        }

        async function fetchProducts() {
            const loadingEl = document.getElementById('loading');
            if (loadingEl) {
                loadingEl.innerHTML = `
                    <div class="loader"></div>
                    <p class="text-gray-600 mt-4">Loading products...</p>
                `;
                loadingEl.style.display = 'flex';
            }
            
            try {
                console.log('Fetching products from fakestoreapi.com using Axios...');
                const response = await axios.get('https://fakestoreapi.com/products', {
                    timeout: 10000,
                    headers: {
                        'Accept': 'application/json',
                        'Cache-Control': 'no-cache'
                    }
                });
                const products = response.data;
                if (!Array.isArray(products)) {
                    throw new Error('API response is not an array');
                }
                // Extract unique categories from products
                const categories = ['all', ...new Set(products.map(p => p.category))];
                // Update category filter if it exists
                const categoryFilter = document.getElementById('categoryFilter');
                if (categoryFilter) {
                    categoryFilter.innerHTML = categories.map(cat => 
                        `<option value="${cat}">${cat.charAt(0).toUpperCase() + cat.slice(1)}</option>`
                    ).join('');
                }
                // Process and store the products
                allProducts = products.map(product => ({
                    ...product,
                    price: Number(product.price),
                    image: product.image || 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg'
                }));
                if (loadingEl) loadingEl.style.display = 'none';
                displayProducts();
            } catch (error) {
                console.error('Error loading products:', error);
                if (loadingEl) {
                    loadingEl.innerHTML = `
                        <div class="text-center py-8">
                            <div class="text-4xl mb-4">⚠️</div>
                            <p class="text-gray-600 mb-4">Unable to load products</p>
                            <div class="text-sm text-red-500 mb-4 p-4 bg-red-50 rounded-lg">
                                ${error.response ? 
                                    `Server Error: ${error.response.status} - ${error.response.statusText}` :
                                    `Network Error: ${error.message}`
                                }
                            </div>
                            <p class="text-gray-500 mb-4">Retrying in 5 seconds...</p>
                            <button onclick="fetchProducts()" class="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                                Try Again Now
                            </button>
                        </div>
                    `;
                    setTimeout(fetchProducts, 5000);
                }
                // Use demo products as fallback
                allProducts = [
                    {
                        id: 1,
                        title: "Fjallraven - Foldsack No. 1 Backpack",
                        price: 109.95,
                        description: "Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday",
                        category: "men's clothing",
                        image: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg"
                    },
                    {
                        id: 2,
                        title: "Mens Casual Premium Slim Fit T-Shirts",
                        price: 22.3,
                        description: "Slim-fitting style, contrast raglan long sleeve, three-button henley placket, light weight & soft fabric for breathable and comfortable wearing.",
                        category: "men's clothing",
                        image: "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg"
                    },
                    {
                        id: 3,
                        title: "Mens Cotton Jacket",
                        price: 55.99,
                        description: "Great outerwear jackets for Spring/Autumn/Winter, suitable for many occasions, such as working, hiking, camping, mountain/rock climbing, cycling, traveling or other outdoors.",
                        category: "men's clothing",
                        image: "https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_.jpg"
                    }
                ];
                // Update category filter for fallback
                const fallbackCategories = ['all', ...new Set(allProducts.map(p => p.category))];
                const categoryFilter = document.getElementById('categoryFilter');
                if (categoryFilter) {
                    categoryFilter.innerHTML = fallbackCategories.map(cat => 
                        `<option value="${cat}">${cat.charAt(0).toUpperCase() + cat.slice(1)}</option>`
                    ).join('');
                }
                displayProducts();
            }
        }

        function displayProducts() {
            const grid = document.getElementById('productsGrid');
            if (!grid) {
                console.error('Products grid element not found');
                return;
            }

            const maxPrice = document.getElementById('priceRange')?.value || 1000;
            const selectedCategory = document.getElementById('categoryFilter')?.value;
            
            console.log(`Displaying products (Max Price: ${maxPrice}, Category: ${selectedCategory})`);
            console.log(`Total products available: ${allProducts?.length || 0}`);
            
            // Ensure we have products to display
            if (!allProducts || allProducts.length === 0) {
                grid.innerHTML = `
                    <div class="col-span-full text-center py-8 text-gray-500">
                        <div class="text-6xl mb-4">📦</div>
                        <p>No products available. Please try again later.</p>
                    </div>
                `;
                return;
            }

            const filteredProducts = allProducts.filter(product => {
                const matchesPrice = product && product.price && product.price <= maxPrice;
                const matchesCategory = !selectedCategory || selectedCategory === 'all' || product.category === selectedCategory;
                return matchesPrice && matchesCategory;
            });

            // Show "no results" message if all products are filtered out
            if (filteredProducts.length === 0) {
                grid.innerHTML = `
                    <div class="col-span-full text-center py-8 text-gray-500">
                        <div class="text-6xl mb-4">🔍</div>
                        <p>No products match the selected price range.</p>
                        <button onclick="document.getElementById('priceRange').value=1000;displayProducts()" 
                                class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                            Reset Filters
                        </button>
                    </div>
                `;
                return;
            }

            grid.innerHTML = filteredProducts.map(product => {
                // Calculate discount (10% off)
                const discountPercent = 10;
                const discountedPrice = product.price * (1 - discountPercent / 100);
                return `
                <div class="bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 rounded-xl shadow-lg p-4 flex flex-col transition-all duration-300 hover:from-blue-100 hover:to-blue-300 hover:scale-105 hover:shadow-2xl group relative">
                    <span class="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow-lg">
                        <i class='fas fa-tags'></i> ${discountPercent}% OFF
                    </span>
                    <img src="${product.image}" alt="${product.title}" class="w-full h-48 object-contain mb-4 rounded-lg group-hover:shadow-lg transition-all duration-300">
                    <h3 class="font-semibold mb-2 flex-1 text-gray-800 group-hover:text-blue-700 transition">${product.title}</h3>
                    <div class="flex justify-between items-center mt-2">
                        <div>
                            <span class="text-blue-600 font-bold group-hover:text-blue-800 transition">${formatPrice(discountedPrice)}</span>
                            <span class="text-gray-400 line-through text-sm ml-2">${formatPrice(product.price)}</span>
                        </div>
                        <button onclick="showProductDetails(${product.id})" class="px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all duration-300 shadow-md bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 animate-gradient-x text-white relative overflow-hidden">
                            <span class="relative z-10">View Details</span>
                            <span class="absolute inset-0 bg-gradient-to-r from-white/20 via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700 animate-shine"></span>
                        </button>
                    </div>
                </div>
                `;
            }).join('');
        }

        function showProductDetails(productId) {
            currentProduct = allProducts.find(p => p.id === productId);
            if (!currentProduct) return;

            document.getElementById('modalTitle').textContent = currentProduct.title;
            document.getElementById('modalImage').src = currentProduct.image;
            document.getElementById('modalDescription').textContent = currentProduct.description;
            // Discount logic
            const discountPercent = 10;
            const discountedPrice = currentProduct.price * (1 - discountPercent / 100);
            document.getElementById('modalPrice').innerHTML = `
                <span class='text-blue-600 font-bold'>${formatPrice(discountedPrice)}</span>
                <span class='text-gray-400 line-through text-base ml-2'>${formatPrice(currentProduct.price)}</span>
                <span class='bg-red-500 text-white text-xs px-2 py-1 rounded-full ml-2 align-middle'><i class='fas fa-tags'></i> ${discountPercent}% OFF</span>
            `;
            document.getElementById('productModal').classList.remove('hidden');
        }

        function closeModal() {
            document.getElementById('productModal').classList.add('hidden');
            currentProduct = null;
        }

        function addToCartFromModal() {
            if (!currentProduct) return;
            // Calculate discounted price
            const discountPercent = 10;
            const discountedPrice = currentProduct.price * (1 - discountPercent / 100);
            const productForCart = {
                ...currentProduct,
                price: discountedPrice,
                originalPrice: currentProduct.price,
                discountPercent
            };
            const existingItem = cart.find(item => item.id === currentProduct.id);
            if (existingItem) {
                existingItem.quantity = (existingItem.quantity || 1) + 1;
            } else {
                cart.push({...productForCart, quantity: 1});
            }
            saveCart();
            updateCartCount();
            closeModal();
        }

        function loadCart() {
            cart = JSON.parse(localStorage.getItem('cart')) || [];
        }

        function saveCart() {
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
        }

        function updateCartCount() {
            const count = cart.reduce((total, item) => total + (item.quantity || 1), 0);
            document.getElementById('cartCount').textContent = count;
        }

        function displayCart() {
            const cartList = document.getElementById('cartList');
            const emptyCart = document.getElementById('emptyCart');
            const cartItems = document.getElementById('cartItems');

            if (cart.length === 0) {
                emptyCart.classList.remove('hidden');
                cartItems.classList.add('hidden');
                return;
            }

            emptyCart.classList.add('hidden');
            cartItems.classList.remove('hidden');

            cartList.innerHTML = cart.map((item, index) => `
                <div class="bg-white rounded-lg shadow-md p-4 flex gap-4">
                    <img src="${item.image}" alt="${item.title}" class="w-24 h-24 object-contain rounded">
                    <div class="flex-1">
                        <h3 class="font-semibold text-lg mb-2">${item.title}</h3>
                        <p class="text-blue-600 font-bold text-xl mb-3">${formatPrice(item.price)}</p>
                        <div class="flex items-center gap-3">
                            <div class="flex items-center border rounded-lg">
                                <button onclick="updateQuantity(${index}, -1)" class="px-3 py-1 hover:bg-gray-100">-</button>
                                <span class="px-3 py-1 border-x">${item.quantity || 1}</span>
                                <button onclick="updateQuantity(${index}, 1)" class="px-3 py-1 hover:bg-gray-100">+</button>
                            </div>
                            <button onclick="removeFromCart(${index})" class="text-red-600 hover:text-red-700">Remove</button>
                        </div>
                    </div>
                </div>
            `).join('');

            updateCartTotals();
        }

        function updateQuantity(index, change) {
            const item = cart[index];
            item.quantity = (item.quantity || 1) + change;
            
            if (item.quantity < 1) {
                cart.splice(index, 1);
            }
            
            saveCart();
            displayCart();
        }

        function removeFromCart(index) {
            cart.splice(index, 1);
            saveCart();
            displayCart();
        }

        function clearCart() {
            if (confirm('Are you sure you want to clear all items from your cart?')) {
                cart = [];
                saveCart();
                displayCart();
            }
        }

        function updateCartTotals() {
            const subtotal = cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
            const tax = subtotal * 0.1; // 10% tax
            const total = subtotal + tax;

            document.getElementById('subtotal').textContent = formatPrice(subtotal);
            document.getElementById('tax').textContent = formatPrice(tax);
            document.getElementById('total').textContent = formatPrice(total);
        }

        function updateOrderSummary() {
            const orderItems = document.getElementById('orderItems');
            const subtotal = cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
            const tax = subtotal * 0.1; // 10% tax
            const total = subtotal + tax;

            orderItems.innerHTML = cart.map(item => `
                <div class="flex justify-between items-center">
                    <div class="flex items-center gap-2">
                        <img src="${item.image}" alt="${item.title}" class="w-12 h-12 object-contain">
                        <div>
                            <p class="font-semibold">${item.title}</p>
                            <p class="text-sm text-gray-600">Qty: ${item.quantity || 1}</p>
                        </div>
                    </div>
                    <p class="font-semibold">${formatPrice(item.price * (item.quantity || 1))}</p>
                </div>
            `).join('');

            document.getElementById('checkoutSubtotal').textContent = formatPrice(subtotal);
            document.getElementById('checkoutTax').textContent = formatPrice(tax);
            document.getElementById('checkoutTotal').textContent = formatPrice(total);
        }

        // Event Listeners
        document.getElementById('categoryFilter').addEventListener('change', displayProducts);
        document.getElementById('priceRange').addEventListener('input', (e) => {
            document.getElementById('priceValue').textContent = `0-${formatPrice(Number(e.target.value))}`;
            displayProducts();
        });

        document.getElementById('checkoutForm').addEventListener('submit', (e) => {
            e.preventDefault();
            // Here you would typically handle the order submission
            alert('Order placed successfully!');
            cart = [];
            saveCart();
            showSection('products');
        });
  
