const products = [
  {
    id: 1,
    title: "Ноутбук Apple MacBook Pro 16",
    price: 99999,
    category: "laptops",
    image: "https://placehold.co/300x300",
  },
  {
    id: 2,
    title: "Смартфон Samsung Galaxy S24",
    price: 39999,
    category: "smartphones",
    image: "https://placehold.co/300x300",
  },
  {
    id: 3,
    title: "Смартфон Samsung Galaxy S25",
    price: 39999,
    category: "smartphones",
    image: "https://placehold.co/300x300",
  },
  {
    id: 4,
    title: "Смартфон Apple Iphone 15 Pro 1Tb",
    price: 39999,
    category: "smartphones",
    image: "https://placehold.co/300x300",
  },
  {
    id: 5,
    title: "Смартфон Apple Iphone 17 Pro 2Tb",
    price: 39999,
    category: "smartphones",
    image: "https://placehold.co/300x300",
  },
];

let cart = [];

let productsGrid = document.getElementById("products-grid");

function fetchProducts() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(products);
    }, 500);
  });
}

async function initShop() {
  const loader = document.getElementById("loader");
  const container = document.querySelector(".products-grid");

  loader.classList.remove("hidden");
  container.innerHTML = "";

  try {
    const data = await fetchProducts();

    loader.classList.add("hidden");

    const htmlString = data
      .map(
        (product) => `
          <article class="product-card">
            <img src="${product.image}" alt="${product.title}">
            <h3>${product.title}</h3>
            <p class="price">${product.price} грн</p>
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

productsGrid.addEventListener("click", (event) => {
  const button = event.target;

  if (button.classList.contains("btn-buy")) {
    const productId = Number(button.dataset.id);
    const product = products.find((item) => item.id === productId);
    addToCart(product);
  }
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