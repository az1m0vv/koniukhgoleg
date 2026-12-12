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
    id: 2,
    title: "Смартфон Samsung Galaxy S25",
    price: 39999,
    category: "smartphones",
    image: "https://placehold.co/300x300",
  },
  {
    id: 2,
    title: "Смартфон Apple Iphone 15 Pro 1Tb",
    price: 39999,
    category: "smartphones",
    image: "https://placehold.co/300x300",
  },
  {
    id: 2,
    title: "Смартфон Apple Iphone 17 Pro 2Tb",
    price: 39999,
    category: "smartphones",
    image: "https://placehold.co/300x300",
  },
];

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