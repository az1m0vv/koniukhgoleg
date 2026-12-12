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

console.log(productsGrid);

const htmlString = products
  .map((product) => {
    return `
        <article class="product-card">
            <img src="${product.image}" alt="${product.title}">
            <h3>${product.title}</h3>
            <p class="price">${product.price} грн</p>
            <button class="btn btn-buy" data-id="${product.id}">Купити</button>
        </article>
    `;
  })
  .join("");

productsGrid.innerHTML = htmlString;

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
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector(".cart-counter").textContent = totalQuantity;

  console.log("Вміст кошика:", cart);
  console.log("Загальна сума:", calculateTotal(), "грн");
}