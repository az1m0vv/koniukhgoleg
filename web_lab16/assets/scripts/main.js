// ЛР №16. У localStorage зберігаємо кошик і список ID улюблених товарів.
const CART_STORAGE_KEY = "techshop_cart";
const FAVORITES_STORAGE_KEY = "techshop_favorites";

let globalStoreProducts = [];
let cart = loadCartFromStorage();
let favoriteProductIds = loadFavoritesFromStorage();

// Обидва списки читаємо однаково. Пошкоджений запис не заважає роботі магазину.
function readList(key) {
  try {
    const text = localStorage.getItem(key);
    if (text === null) return [];
    const list = JSON.parse(text);
    if (Array.isArray(list)) return list;
    removeLocalItem(key);
  } catch (error) {
    if (error instanceof SyntaxError) removeLocalItem(key);
    console.warn("Не вдалося прочитати", key, error.name);
  }
  return [];
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (error) {
    console.warn("Не вдалося зберегти", key, error.name);
  }
}

function removeLocalItem(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn("Не вдалося видалити", key, error.name);
  }
}

function loadCartFromStorage() {
  return readList(CART_STORAGE_KEY).filter(item =>
    item && Number.isSafeInteger(item.id) && item.id > 0 &&
    typeof item.title === "string" && Number.isFinite(item.price) && item.price >= 0 &&
    Number.isSafeInteger(item.quantity) && item.quantity > 0
  );
}

function saveCartToStorage() {
  saveList(CART_STORAGE_KEY, cart);
}

function loadFavoritesFromStorage() {
  const ids = readList(FAVORITES_STORAGE_KEY);
  return [...new Set(ids.filter(id => Number.isSafeInteger(id) && id > 0))];
}

function saveFavoritesToStorage() {
  saveList(FAVORITES_STORAGE_KEY, favoriteProductIds);
}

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
  renderFavoritesZone();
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
      <button class="btn-favorite" type="button">До улюбленого</button>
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

container.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = Number(button.closest(".product-card").dataset.id);
  if (button.classList.contains("btn-buy")) addToCart(id);
  if (button.classList.contains("btn-favorite")) addToFavorites(id);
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

// Перетягування або кнопка на сенсорному екрані додають товар лише один раз.
favoritesZone.addEventListener("drop", event => {
  event.preventDefault();
  favoritesZone.classList.remove("drag-over");
  addToFavorites(Number(event.dataTransfer.getData("text/plain")));
});

function addToFavorites(id) {
  if (favoriteProductIds.includes(id)) return;
  if (!globalStoreProducts.some(product => product.id === id)) return;
  favoriteProductIds.push(id);
  saveFavoritesToStorage();
  renderFavoritesZone();
}

function renderFavoritesZone() {
  // Шукаємо в усьому каталозі, навіть коли активний пошук.
  const items = globalStoreProducts.filter(product => favoriteProductIds.includes(product.id));
  favoritesZone.replaceChildren();
  if (items.length === 0) {
    favoritesZone.textContent = window.matchMedia("(hover: none)").matches
      ? "Натисніть «До улюбленого» на картці товару"
      : "Перетягніть сюди товари в «Улюблене»";
    return;
  }
  const heading = document.createElement("h4");
  heading.textContent = `Улюблені товари (${items.length})`;
  favoritesZone.append(heading);

  const list = document.createElement("div");
  list.className = "fav-chips";
  for (const item of items) {
    const label = document.createElement("span");
    label.className = "fav-chip";
    label.title = item.title;
    label.textContent = item.title.length > 26 ? item.title.slice(0, 26) + "…" : item.title;
    const remove = document.createElement("button");
    remove.className = "btn-remove-fav";
    remove.dataset.id = item.id;
    remove.setAttribute("aria-label", "Видалити з улюбленого " + item.title);
    remove.textContent = "×";
    label.append(remove);
    list.append(label);
  }
  favoritesZone.append(list);
}

favoritesZone.addEventListener("click", event => {
  if (!event.target.classList.contains("btn-remove-fav")) return;
  const id = Number(event.target.dataset.id);
  favoriteProductIds = favoriteProductIds.filter(itemId => itemId !== id);
  saveFavoritesToStorage();
  renderFavoritesZone();
});

// Записуємо кошик лише після дій користувача, а не під час відображення.
function addToCart(productId) {
  const product = globalStoreProducts.find(item => item.id === productId);
  if (!product) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    changeCartQuantity(productId, 1);
    return;
  }
  const { id, title, price } = product;
  cart.push({ id, title, price, quantity: 1 });
  saveCartToStorage();
  updateUI();
}

function changeCartQuantity(productId, delta) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter(item => item.id !== productId);
  if (cart.length === 0) {
    clearCart();
    return;
  }
  saveCartToStorage();
  updateUI();
}

function clearCart() {
  cart = [];
  removeLocalItem(CART_STORAGE_KEY);
  updateUI();
}

function calculateTotal() {
  return cart.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100;
}

function updateCartSummary() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = calculateTotal();

  document.querySelector(".cart-counter").textContent = totalQuantity;
  document.querySelector(".cart-total").textContent = subtotal.toFixed(2) + " грн";
  document.getElementById("cartTotalSum").textContent = subtotal.toFixed(2);
  return subtotal;
}

const cartItemsContainer = document.getElementById("cartItemsContainer");
const clearCartBtn = document.getElementById("clearCartBtn");

function renderCartModalItems() {
  cartItemsContainer.replaceChildren();
  clearCartBtn.disabled = cart.length === 0;
  if (!cart.length) cartItemsContainer.textContent = "Кошик порожній";

  for (const item of cart) {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.dataset.id = item.id;
    // Записані назви товарів вставляємо як текст.
    row.innerHTML = `
      <p></p>
      <button data-delta="-1" aria-label="Зменшити кількість">−</button>
      <span class="quantity"></span>
      <button data-delta="1" aria-label="Збільшити кількість">+</button>
      <span class="cost"></span>`;
    row.querySelector("p").textContent = item.title;
    row.querySelector(".quantity").textContent = item.quantity;
    row.querySelector(".cost").textContent = (item.price * item.quantity).toFixed(2) + " грн";
    cartItemsContainer.append(row);
  }
}

cartItemsContainer.addEventListener("click", event => {
  const button = event.target.closest("[data-delta]");
  if (!button) return;
  const productId = Number(button.closest(".cart-item").dataset.id);
  changeCartQuantity(productId, Number(button.dataset.delta));
});

clearCartBtn.addEventListener("click", clearCart);

function updateUI() {
  const subtotal = updateCartSummary();
  renderCartModalItems();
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

// Подія storage надходить в інші вкладки того самого сайту.
// Коли в іншій вкладці виконано localStorage.clear(), key дорівнює null.
function syncFromStorage(key) {
  if (key === CART_STORAGE_KEY || key === null) {
    cart = loadCartFromStorage();
    updateUI();
  }
  if (key === FAVORITES_STORAGE_KEY || key === null) {
    favoriteProductIds = loadFavoritesFromStorage();
    renderFavoritesZone();
  }
  if (key === THEME_STORAGE_KEY || key === null) initTheme();
}

window.addEventListener("storage", event => {
  if (event.storageArea === localStorage) syncFromStorage(event.key);
});

// Відновлення сторінки кнопкою «Назад» без повторного запуску скриптів.
window.addEventListener("pageshow", event => {
  if (event.persisted) syncFromStorage(null);
});

initShop();
