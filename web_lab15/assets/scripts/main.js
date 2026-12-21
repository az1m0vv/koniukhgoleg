let globalStoreProducts = [];
let cart = [];

const container = document.querySelector(".products-grid");

const searchInput = document.getElementById("searchInput");
const searchResultCount = document.getElementById("searchResultCount");

async function fetchProducts() {
  const response = await fetch("https://fakestoreapi.com/products?limit=8", {
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error(`HTTP помилка: ${response.status}`);
  return response.json();
}

// Резервні дані для демонстрації, якщо FakeStore API тимчасово не працює.
function getLocalProducts() {
  const products = [
    ["Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops", 109.95, 3.9, "Рюкзак для ноутбука до 15 дюймів."],
    ["Mens Casual Premium Slim Fit T-Shirts", 22.30, 4.1, "Футболка з короткими рукавами."],
    ["Mens Cotton Jacket", 55.99, 4.7, "Чоловіча бавовняна куртка."],
    ["Mens Casual Slim Fit", 15.99, 2.1, "Синій джемпер з довгими рукавами."],
    ["John Hardy Women's Legends Naga Gold & Silver Dragon Station Chain Bracelet", 695, 4.6, "Срібний браслет із золотими деталями."],
    ["Solid Gold Petite Micropave", 168, 3.9, "Тонка каблучка з камінцями."],
    ["White Gold Plated Princess", 9.99, 3, "Каблучка з покриттям із білого золота."],
    ["Pierced Owl Rose Gold Plated Stainless Steel Double", 10.99, 1.9, "Сережки з покриттям із рожевого золота."]
  ];
  return products.map(([title, price, rate, description], index) => ({
    id: index + 1, title, price, description, rating: { rate },
    category: index < 4 ? "men's clothing" : "jewelery",
    image: `assets/images/${index + 1}.jpg`
  }));
}

async function initShop() {
  const loader = document.getElementById("loader");
  loader.classList.remove("hidden");
  try {
    globalStoreProducts = await fetchProducts();
  } catch (error) {
    console.warn("Завантажено резервні товари.", error.message);
    globalStoreProducts = getLocalProducts();
  }
  loader.classList.add("hidden");
  renderProducts(globalStoreProducts);
  if (searchInput.value) searchProducts();
}

// ЛР №15. Ті самі картки використовуємо і для каталогу, і для результатів пошуку.
function renderProducts(products) {
  if (products.length === 0) {
    container.innerHTML = '<p class="no-products">Товарів не знайдено</p>';
    return;
  }

  container.replaceChildren();
  products.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.draggable = true;
    card.dataset.id = product.id;
    card.innerHTML = `
      <img draggable="false">
      <h3></h3>
      <p class="category"></p>
      <p class="rating"></p>
      <p class="description"></p>
      <p class="price"></p>
      <button class="btn btn-buy">Купити</button>
    `;
    const image = card.querySelector("img");
    image.alt = product.title;
    image.onerror = () => {
      image.onerror = null;
      image.src = `assets/images/${product.id}.jpg`;
    };
    image.src = product.image;
    card.querySelector("h3").textContent = product.title;
    card.querySelector(".category").textContent = "Категорія: " + product.category;
    card.querySelector(".rating").textContent = "Рейтинг: " + product.rating.rate;
    card.querySelector(".description").textContent = "Опис: " + product.description;
    card.querySelector(".price").textContent = product.price + " грн";
    card.querySelector(".btn-buy").dataset.id = product.id;
    container.appendChild(card);
  });
}

function searchProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const matchedProducts = globalStoreProducts.filter(product =>
    product.title.toLowerCase().includes(query)
  );
  searchResultCount.textContent = query ? `Знайдено товарів: ${matchedProducts.length}` : "";
  renderProducts(matchedProducts);
}

searchInput.addEventListener("input", searchProducts);
initShop();

container.addEventListener("click", function (event) {
  // обробка кліку на кнопки "Купити"
  // console.log(event.target); // перевіряємо, на що саме клікнули

  // console.log(event.target.classList); // перевіряємо, які класи має елемент, на який клікнули

  if (event.target.classList.contains("btn-buy")) {
    // виведемо в консоль тестово id товару, який клікнули
    const productId = Number(event.target.dataset.id);
    const selectedProduct = globalStoreProducts.find(p => p.id === productId);
    addToCart(selectedProduct);
  }
});

container.addEventListener('dragstart', (event) => {
  if (event.target.classList.contains('product-card')) {
    // Зберігаємо ID товару, який ми почали тягнути в спеціальний "буфер обміну" Drag-and-Drop
    event.dataTransfer.setData('text/plain', event.target.dataset.id);
    event.target.classList.add('dragging'); // Додаємо CSS-клас для напівпрозорості
  }
});

container.addEventListener('dragend', (event) => {
  if (event.target.classList.contains('product-card')) {
    event.target.classList.remove('dragging'); // Повертаємо нормальний вигляд
  }
});

const favoritesZone = document.getElementById('dragAndDropZone');

// Дозволяємо кидання! Без preventDefault() подія drop не спрацює
favoritesZone.addEventListener('dragover', (event) => {
  event.preventDefault();
  favoritesZone.classList.add('drag-over'); // Підсвічуємо зону, коли над нею тягнуть товар
});

// Коли курсор залишає зону - прибираємо підсвітку
favoritesZone.addEventListener('dragleave', () => {
  favoritesZone.classList.remove('drag-over');
});

// Обробка моменту "кидання" (відпускання миші)
favoritesZone.addEventListener('drop', (event) => {
  event.preventDefault();
  favoritesZone.classList.remove('drag-over');

  // Дістаємо збережений ID товару з "буфера обміну"
  const productId = event.dataTransfer.getData('text/plain');

  const product = globalStoreProducts.find(p => p.id === Number(productId));
  if (product) favoritesZone.append(product.title, document.createElement("br"));
});


function addToCart(product) {
  const cartItem = cart.find((item) => item.id === product.id);

  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateUI();
}

function calculateTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateCartSummary() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = calculateTotal();

  document.querySelector(".cart-counter").textContent = totalQuantity;
  document.querySelector(".cart-total").textContent = subtotal.toFixed(2) + " грн";
  document.getElementById("cartTotalSum").textContent = subtotal.toFixed(2);
  return subtotal;
}

function updateUI() {
  const subtotal = updateCartSummary();
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  cartItemsContainer.innerHTML = "";
  cart.forEach(item => {
    const cartItem = document.createElement("p");
    cartItem.textContent = `${item.title} x${item.quantity} | ${(item.price * item.quantity).toFixed(2)} грн`;
    cartItemsContainer.appendChild(cartItem);
  });
  updatePayment(subtotal);
}

const cartButton = document.querySelector(".btn-cart"); // Ваша кнопка в Header з SVG (ПР №7)
const cartOverlay = document.getElementById("cartOverlay");
const closeBtn = document.getElementById("closeCartBtn");

// Функція відкриття
function openCartModal() {
  cartOverlay.classList.remove("hidden");
}

// Функція закриття
function closeCartModal() {
  cartOverlay.classList.add("hidden");
}

// Вішаємо слухачі
cartButton.addEventListener("click", openCartModal);
closeBtn.addEventListener("click", closeCartModal);

// Закриття кліком по темному фону (оверлею) повз вікно
cartOverlay.addEventListener("click", (event) => {
  if (event.target === cartOverlay) {
    closeCartModal();
  }
});
