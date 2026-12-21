let globalStoreProducts = [];
let cart = [];

const container = document.querySelector(".products-grid");

async function fetchProducts() {
  try {
    // 1. Надсилаємо мережевий GET-запит
    const response = await fetch(
      "https://fakestoreapi.com/products?limit=8",
    );
    if (!response.ok) {
      throw new Error(`HTTP помилка: ${response.status}`);
    }

    // 3. Розпаковуємо тіло відповіді з JSON у звичайний масив JavaScript
    const realProducts = await response.json();

    console.log("Дані з сервера:", realProducts);

    return realProducts;
  } catch (error) {
    console.error("Помилка завантаження товарів:", error.message);
    throw error;
  }
}

async function initShop() {
  const loader = document.getElementById("loader");
  const container = document.querySelector(".products-grid");

  loader.classList.remove("hidden");
  container.innerHTML = "";

  try {
    // Чекаємо відповідь від сервера з фейк даними
    const data = await fetchProducts();
    globalStoreProducts = data;

    loader.classList.add("hidden");

    const htmlString = data
      .map(
        (product) => `
          <article class="product-card" draggable="true" data-id="${product.id}">
            <img src="${product.image}" alt="${product.title}" draggable="false">
            <h3>${product.title}</h3>
            <p>Категорія: ${product.category}</p>
            <p>Рейтинг: ${product.rating.rate}</p>
            <p>Опис: ${product.description}</p>
            <p class="price">${product.price}</p>
            <button class="btn btn-buy" data-id="${product.id}">Купити</button>
        </article>
        `,
      )
      .join("");

    container.innerHTML = htmlString;
  } catch (error) {

    loader.classList.add("hidden");
    container.innerHTML = `<p class="error">Помилка: ${error.message}</p>`;
  }
}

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

  // Візуалізуємо дію (в реальному проекті тут буде додавання до масиву favorites)

  console.log(globalStoreProducts.find(p => p.id === Number(productId)));

  favoritesZone.innerHTML += globalStoreProducts.find(p => p.id === Number(productId)).title;
  favoritesZone.innerHTML += "<br>";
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

function updateUI() {
  const num = document.querySelector(".cart-counter");
  const total = document.querySelector(".cart-total");

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  num.textContent = totalQuantity;
  total.textContent = calculateTotal() + " грн";

  document.getElementById("cartTotalSum").textContent = calculateTotal();
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  
  cartItemsContainer.innerHTML = "";
  cart.forEach((element) =>{
    const cartItem = document.createElement("div");
    cartItem.innerHTML  = 
      `<p>${element.title} x${element.quantity} | ${element.price * element.quantity} грн</p>`;
    cartItemsContainer.appendChild(cartItem);

  });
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