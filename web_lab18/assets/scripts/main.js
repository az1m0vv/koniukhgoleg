// ЛР №16. У localStorage зберігаємо кошик і список ID улюблених товарів.
const CART_STORAGE_KEY = "techshop_cart";
const FAVORITES_STORAGE_KEY = "techshop_favorites";
const orderService = new OrderProcessingService();
const orderForm = document.getElementById("checkoutOrderForm");
let orderDTO = null; // Доступний у DevTools, доки відкритий результат замовлення.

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
  ).map(item => ({ ...orderService.sanitizeProductForCart(item), quantity: item.quantity }));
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


async function fetchProducts() {
  const response = await fetch("https://fakestoreapi.com/products?limit=20", {
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error(`HTTP помилка: ${response.status}`);
  const products = await response.json();
  if (!Array.isArray(products) || !products.length) throw new Error("Порожній каталог");
  return products;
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
    ["Pierced Owl Rose Gold Plated Stainless Steel Double", 10.99, 1.9, "Сережки з покриттям із рожевого золота."],
    ["WD 2TB Elements Portable External Hard Drive - USB 3.0", 64, 3.3, "Зовнішній жорсткий диск на 2 ТБ з підключенням USB 3.0."],
    ["SanDisk SSD PLUS 1TB Internal SSD - SATA III", 109, 2.9, "Внутрішній твердотільний накопичувач на 1 ТБ."],
    ["Silicon Power 256GB SSD 3D NAND A55 SLC Cache Performance Boost SATA III 2.5", 109, 4.8, "Накопичувач формату 2,5 дюйма з пам’яттю 3D NAND."],
    ["WD 4TB Gaming Drive Works with Playstation 4 Portable External Hard Drive", 114, 4.8, "Зовнішній диск для зберігання ігор обсягом 4 ТБ."],
    ["Acer SB220Q bi 21.5 inches Full HD (1920 x 1080) IPS Ultra-Thin", 599, 2.9, "Тонкий монітор з IPS-матрицею та роздільною здатністю Full HD."],
    ["Samsung 49-Inch CHG90 144Hz Curved Gaming Monitor (LC49HG90DMNXZA) – Super Ultrawide Screen QLED", 999.99, 2.2, "Ігровий монітор із вигнутим екраном і частотою 144 Гц."],
    ["BIYLACLESEN Women's 3-in-1 Snowboard Jacket Winter Coats", 56.99, 2.6, "Зимова куртка зі знімною підкладкою."],
    ["Lock and Love Women's Removable Hooded Faux Leather Moto Biker Jacket", 29.95, 2.9, "Куртка зі штучної шкіри зі знімним капюшоном."],
    ["Rain Jacket Women Windbreaker Striped Climbing Raincoats", 39.99, 3.8, "Легка вітрівка для дощової погоди."],
    ["MBJ Women's Solid Short Sleeve Boat Neck V", 9.85, 4.7, "Однотонна футболка з короткими рукавами."],
    ["Opna Women's Short Sleeve Moisture", 7.95, 4.5, "Спортивна футболка з тканини, що відводить вологу."],
    ["DANVOUY Womens T Shirt Casual Cotton Short", 12.99, 3.6, "Повсякденна бавовняна футболка з написом."]
  ];
  return products.map(([title, price, rate, description], index) => ({
    id: index + 1, title, price, description, rating: { rate },
    category: index < 4 ? "men's clothing" : index < 8 ? "jewelery" :
              index < 14 ? "electronics" : "women's clothing",
    image: `assets/images/${index + 1}.jpg`
  }));
}

async function initShop() {
  const loader = document.getElementById("loader");
  loader.classList.remove("hidden");
  const controls = document.querySelectorAll(".toolbar-control, .catalog-toolbar button");
  controls.forEach(control => control.disabled = true);
  try {
    globalStoreProducts = await fetchProducts();
  } catch (error) {
    console.warn("Завантажено резервні товари.", error.message);
    globalStoreProducts = getLocalProducts();
  }
  loader.classList.add("hidden");
  populateCategorySelect(globalStoreProducts);
  catalogState = readStateFromURL();
  applyStateToControls();
  updateCatalog("replace");
  renderFavoritesZone();
  controls.forEach(control => control.disabled = false);
}

// ЛР №15. Ті самі картки використовуємо і для каталогу, і для результатів пошуку.
function renderProducts(products) {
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
    card.querySelector(".rating").textContent = "Рейтинг: " + (product.rating?.rate ?? "—");
    card.querySelector(".description").textContent = "Опис: " + product.description;
    card.querySelector(".price").textContent = product.price.toFixed(2) + " грн";
    card.querySelector(".btn-buy").dataset.id = product.id;
    container.appendChild(card);
  });
}

// ЛР №17. Усі параметри поточної вибірки зібрані в одному об'єкті.
const CATALOG_DEFAULTS = Object.freeze({
  q: "", category: "all", sort: "default", page: 1,
  minPrice: null, maxPrice: null, perPage: 6
});
const MAX_QUERY_LENGTH = 50;
const ALLOWED_SORTS = ["default", "price_asc", "price_desc", "title_asc", "rating_desc"];
const ALLOWED_PAGE_SIZES = [4, 6, 8, 12];
let catalogState = { ...CATALOG_DEFAULTS };
let totalCatalogPages = 1;
let searchInProgress = false;

const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");
const perPageSelect = document.getElementById("perPageSelect");
const minPriceInput = document.getElementById("minPrice");
const maxPriceInput = document.getElementById("maxPrice");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const shareLinkBtn = document.getElementById("shareLinkBtn");
const paginationContainer = document.getElementById("pagination");
const catalogInfo = document.getElementById("catalogInfo");

function getAvailableCategories(products) {
  return [...new Set(products.map(product => product.category))];
}

function populateCategorySelect(products) {
  categorySelect.replaceChildren(new Option("Усі категорії", "all"));
  for (const category of getAvailableCategories(products)) {
    const label = category.charAt(0).toUpperCase() + category.slice(1);
    categorySelect.add(new Option(label, category));
  }
}

function validateCategory(category) {
  return getAvailableCategories(globalStoreProducts).includes(category) ? category : "all";
}

function readPrice(value) {
  if (value === null || value.trim() === "") return null;
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 ? price : null;
}

function getPriceRange(min, max) {
  let minPrice = readPrice(min);
  let maxPrice = readPrice(max);
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }
  return { minPrice, maxPrice };
}

// Спочатку завантажуємо товари, щоб перевірити категорію за реальним списком.
function readStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  const q = (params.get("q") || "").replace(/[\r\n]/g, "").trim().slice(0, MAX_QUERY_LENGTH);
  const category = validateCategory(params.get("category"));
  const sort = params.get("sort");
  const rawPage = params.get("page") || "";
  const page = /^\d+$/.test(rawPage) ? Number.parseInt(rawPage, 10) : 1;
  const perPage = Number(params.get("perPage"));
  return {
    q, category,
    sort: ALLOWED_SORTS.includes(sort) ? sort : CATALOG_DEFAULTS.sort,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    ...getPriceRange(params.get("minPrice"), params.get("maxPrice")),
    perPage: ALLOWED_PAGE_SIZES.includes(perPage) ? perPage : CATALOG_DEFAULTS.perPage
  };
}

function buildCatalogURL(state) {
  const url = new URL(window.location.href);
  const params = new URLSearchParams();
  for (const key of Object.keys(CATALOG_DEFAULTS)) {
    if (state[key] !== CATALOG_DEFAULTS[key]) params.set(key, String(state[key]));
  }
  url.search = params.toString();
  return url;
}

function syncURL(mode) {
  const url = buildCatalogURL(catalogState);
  if (mode === "push" && url.href === location.href) return;
  const snapshot = { ...catalogState };
  if (mode === "replace") {
    history.replaceState(snapshot, "", url);
  } else {
    history.pushState(snapshot, "", url);
  }
}

// Відбираємо товари, сортуємо всю вибірку і лише тоді беремо потрібний зріз.
function filterProducts(products, { q, category, minPrice = null, maxPrice = null }) {
  const query = q.toLowerCase();
  return products.filter(product =>
    product.title.toLowerCase().includes(query) &&
    (category === "all" || product.category === category) &&
    (minPrice === null || product.price >= minPrice) &&
    (maxPrice === null || product.price <= maxPrice)
  );
}

function sortProducts(products, sort) {
  const sorted = [...products];
  switch (sort) {
    case "price_asc": return sorted.sort((a, b) => a.price - b.price);
    case "price_desc": return sorted.sort((a, b) => b.price - a.price);
    case "title_asc": return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case "rating_desc":
      return sorted.sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0));
    default: return sorted;
  }
}

function paginateProducts(products, page, perPage) {
  const totalItems = products.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * perPage;
  const endIndex = startIndex + perPage;
  return {
    items: products.slice(startIndex, endIndex),
    totalItems, totalPages, currentPage, startIndex
  };
}

function renderCatalogInfo(totalItems, startIndex, shownCount) {
  if (totalItems === 0) {
    // Запит з адреси відображається лише як текст.
    catalogInfo.textContent = catalogState.q
      ? `За запитом «${catalogState.q}» нічого не знайдено`
      : "За цими фільтрами товарів немає";
    return;
  }
  const end = startIndex + shownCount;
  catalogInfo.textContent = `Показано ${startIndex + 1}–${end} з ${totalItems} товарів`;
}

function renderPagination(page, totalPages) {
  paginationContainer.replaceChildren();
  if (totalPages <= 1) return;

  function addButton(text, target, label, disabled = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "page-btn";
    button.textContent = text;
    button.dataset.page = target;
    button.disabled = disabled;
    button.setAttribute("aria-label", label);
    if (target === page) {
      button.classList.add("is-active");
      button.setAttribute("aria-current", "page");
    }
    paginationContainer.append(button);
  }

  addButton("‹", page - 1, "Попередня сторінка", page === 1);
  for (let i = 1; i <= totalPages; i++) addButton(i, i, `Сторінка ${i}`);
  addButton("›", page + 1, "Наступна сторінка", page === totalPages);
}

function applyStateToControls() {
  searchInput.value = catalogState.q;
  categorySelect.value = catalogState.category;
  sortSelect.value = catalogState.sort;
  minPriceInput.value = catalogState.minPrice ?? "";
  maxPriceInput.value = catalogState.maxPrice ?? "";
  perPageSelect.value = catalogState.perPage;
}

function updateCatalog(historyMode = null) {
  if (historyMode !== "replace") searchInProgress = false;
  const filtered = filterProducts(globalStoreProducts, catalogState);
  const sorted = sortProducts(filtered, catalogState.sort);
  const result = paginateProducts(sorted, catalogState.page, catalogState.perPage);
  catalogState.page = result.currentPage;
  totalCatalogPages = result.totalPages;
  renderProducts(result.items);
  renderPagination(result.currentPage, result.totalPages);
  renderCatalogInfo(result.totalItems, result.startIndex, result.items.length);
  if (historyMode) syncURL(historyMode);
}

// Нове введення скасовує попередній таймер. Скидання і «Назад» теж його скасовують.
function debounce(callback, delay) {
  let timer;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(callback, delay);
  }
  schedule.cancel = () => clearTimeout(timer);
  return schedule;
}

function applySearch() {
  const q = searchInput.value.trim().slice(0, MAX_QUERY_LENGTH);
  if (q === catalogState.q) return;
  // Один запис на весь пошук, щоб «Назад» відновлювало вибірку до введення.
  if (!searchInProgress) {
    history.pushState({ ...catalogState }, "", location.href);
    searchInProgress = true;
  }
  catalogState.q = q;
  catalogState.page = 1;
  updateCatalog("replace");
}

const delayedSearch = debounce(applySearch, 300);
searchInput.addEventListener("input", delayedSearch);

function changeFilters() {
  delayedSearch.cancel();
  catalogState = {
    q: searchInput.value.trim().slice(0, MAX_QUERY_LENGTH),
    category: categorySelect.value,
    sort: sortSelect.value,
    ...getPriceRange(minPriceInput.value, maxPriceInput.value),
    perPage: Number(perPageSelect.value),
    page: 1
  };
  applyStateToControls();
  updateCatalog("push");
}

for (const input of [categorySelect, sortSelect, minPriceInput, maxPriceInput, perPageSelect]) {
  input.addEventListener("change", changeFilters);
}

resetFiltersBtn.addEventListener("click", () => {
  delayedSearch.cancel();
  catalogState = { ...CATALOG_DEFAULTS };
  applyStateToControls();
  updateCatalog("push");
});

function goToPage(page) {
  if (page < 1 || page > totalCatalogPages || page === catalogState.page) return;
  delayedSearch.cancel();
  applySearch();
  catalogState.page = page;
  updateCatalog("push");
  document.querySelector(".catalog-toolbar").scrollIntoView({ behavior: "smooth" });
}

paginationContainer.addEventListener("click", event => {
  const button = event.target.closest(".page-btn");
  if (button && !button.disabled) goToPage(Number(button.dataset.page));
});

document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest("input, textarea, select, [contenteditable]")) return;
  if (!cartOverlay.classList.contains("hidden")) return;
  if (event.key === "ArrowLeft") goToPage(catalogState.page - 1);
  if (event.key === "ArrowRight") goToPage(catalogState.page + 1);
});

// Читаємо URL поточного запису, не додаючи нових переходів в історію.
window.addEventListener("popstate", () => {
  delayedSearch.cancel();
  catalogState = readStateFromURL();
  applyStateToControls();
  updateCatalog();
});

let shareTimer;
shareLinkBtn.addEventListener("click", async () => {
  delayedSearch.cancel();
  applySearch();
  try {
    await navigator.clipboard.writeText(window.location.href);
    shareLinkBtn.textContent = "Скопійовано";
    clearTimeout(shareTimer);
    shareTimer = setTimeout(() => {
      shareLinkBtn.textContent = "Поділитися посиланням";
    }, 2000);
  } catch {
    window.prompt("Скопіюйте посилання вручну", window.location.href);
  }
});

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

// ЛР №18. Змінюємо лише копії позицій, яких стосується дія.
function toCartItemSnapshot(product) {
  return { ...orderService.sanitizeProductForCart(product), quantity: 1 };
}

function updateCartQuantityImmutable(currentCart, productId, delta) {
  return currentCart
    .map(item => item.id === productId
      ? { ...item, quantity: item.quantity + delta }
      : item)
    .filter(item => item.quantity > 0);
}

function addToCart(productId) {
  const product = globalStoreProducts.find(item => item.id === productId);
  if (!product) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    changeCartQuantity(productId, 1);
    return;
  }
  cart = [...cart, toCartItemSnapshot(product)];
  saveCartToStorage();
  updateUI();
}

function changeCartQuantity(productId, delta) {
  if (!cart.some(item => item.id === productId)) return;
  cart = updateCartQuantityImmutable(cart, productId, delta);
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
  cartOverlay.querySelector(".modal-window").scrollTop = 0;
}

// Функція закриття
function closeCartModal() {
  cartOverlay.classList.add("hidden");
  if (orderDTO) {
    resetOrderPreview();
    orderDTO = null;
  }
  cartButton.focus({ preventScroll: true });
}

// Вішаємо слухачі
cartButton.addEventListener("click", openCartModal);
closeBtn.addEventListener("click", closeCartModal);
document.getElementById("backToCatalogBtn").addEventListener("click", closeCartModal);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !cartOverlay.classList.contains("hidden")) closeCartModal();
});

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

// ЛР №18. Єдиний обробник відправки. Перевірка полів і чернетка залишилися в checkout.js.
orderForm.addEventListener("submit", event => {
  event.preventDefault();
  const message = document.getElementById("checkoutError");
  message.textContent = "";
  if (!cart.length) {
    message.textContent = "Кошик порожній. Додайте товар перед оформленням.";
    return;
  }
  const formData = Object.fromEntries(new FormData(orderForm));
  if (!validateCheckoutForm(formData)) return;

  try {
    const dto = orderService.buildOrderDTO(formData, cart);
    const requestConfig = orderService.prepareRequestPayload(dto);
    console.log("Заморожений DTO", dto);
    console.log("Параметри запиту", requestConfig);

    // Навчальна відповідь. Конфігурація POST залишається в браузері.
    const result = orderService.parseServerResponse({
      success: true,
      status: 201,
      data: { order_id: `ORD-${Date.now()}`, created_at: new Date().toISOString() }
    });
    if (!result.success) {
      message.textContent = result.error;
      return;
    }

    orderDTO = dto;
    showOrderPreview(result.confirmationMessage, orderDTO);
    orderForm.reset();
    clearOrderFormDraft();
    clearCart();
  } catch (error) {
    message.textContent = error.message;
  }
});

initShop();
