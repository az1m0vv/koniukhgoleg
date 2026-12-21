// ЛР №16. Чернетка замовлення належить поточній вкладці.
const DRAFT_ORDER_KEY = "techshop_order_draft";
const orderForm = document.getElementById("checkoutOrderForm");
const promoInput = document.getElementById("orderPromo");

function saveOrderFormDraft() {
  const draft = Object.fromEntries(new FormData(orderForm));
  try {
    sessionStorage.setItem(DRAFT_ORDER_KEY, JSON.stringify(draft));
  } catch (error) {
    console.warn("Не вдалося зберегти чернетку.", error.name);
  }
}

function clearOrderFormDraft() {
  try {
    sessionStorage.removeItem(DRAFT_ORDER_KEY);
  } catch (error) {
    console.warn("Не вдалося видалити чернетку.", error.name);
  }
}

function restoreOrderFormDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_ORDER_KEY);
    if (raw === null) return;
    const draft = JSON.parse(raw);
    if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
      clearOrderFormDraft();
      return;
    }
    for (const field of orderForm.querySelectorAll("input[name]")) {
      if (typeof draft[field.name] === "string") field.value = draft[field.name];
    }
  } catch (error) {
    if (error instanceof SyntaxError) clearOrderFormDraft();
    console.warn("Не вдалося відновити чернетку.", error.name);
  }
}

orderForm.addEventListener("submit", event => {
  event.preventDefault();
  if (cart.length === 0) {
    alert("Ваш кошик порожній! Спочатку додайте товари до кошика.");
    return;
  }
  const formData = new FormData(orderForm);
  const cleanName = formData.get("clientName").trim().replace(/\s+/g, " ");
  const cleanPhone = formData.get("clientPhone").replace(/[\s()-]/g, "");
  const cleanEmail = formData.get("clientEmail").trim().toLowerCase();
  const cleanPromo = formData.get("orderPromo").trim().toUpperCase();

  if (validateCheckoutForm(cleanName, cleanPhone, cleanEmail)) {
    completeCheckoutProcess(cleanName, cleanPhone, cleanEmail, cleanPromo);
  }
});

// 5. Помилка з'являється саме під полем, яке потрібно виправити.
function setError(input, message) {
  const errorId = input.getAttribute("aria-describedby");
  document.getElementById(errorId).textContent = message;
  input.setAttribute("aria-invalid", message !== "");
}

function validateCheckoutForm(name, phone, email) {
  const words = name.split(" ");
  const namePattern = /^\p{L}+(?:['’ʼ-]\p{L}+)*$/u;
  const validName = words.length >= 2 && words.every(word => word.length >= 2 && namePattern.test(word));
  const phonePattern = /^\+?380\d{9}$/;
  const emailPattern = /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

  setError(orderForm.elements.clientName,
    validName ? "" : "Введіть ім’я та прізвище, щонайменше по дві літери.");
  setError(orderForm.elements.clientPhone,
    phonePattern.test(phone) ? "" : "Введіть номер у форматі +380971234567.");
  setError(orderForm.elements.clientEmail,
    emailPattern.test(email) ? "" : "Введіть адресу на зразок user@mail.com.");

  const firstError = orderForm.querySelector('[aria-invalid="true"]');
  if (firstError) firstError.focus();
  return !firstError;
}

orderForm.addEventListener("input", event => {
  saveOrderFormDraft();
  if (event.target.getAttribute("aria-invalid") === "true") setError(event.target, "");
});

// 6. Попередній розрахунок у формі та фінальний чек використовують одну функцію.
function calculatePayment(subtotal, promo) {
  // За прикладом у методичці сума знижки округлюється до цілої гривні.
  const discountAmount = promo === "SALE10" ? Math.round(subtotal * 0.1) : 0;
  const totalToPay = Number(Math.max(0, subtotal - discountAmount).toFixed(2));
  return { discountAmount, totalToPay };
}

function updatePayment(subtotal) {
  const promo = promoInput.value.trim().toUpperCase();
  const { discountAmount, totalToPay } = calculatePayment(subtotal, promo);
  const message = document.getElementById("promoMessage");
  message.textContent = "";
  if (promo === "SALE10") {
    message.textContent = `Знижка 10% −${discountAmount.toFixed(2) + " грн"}`;
  } else if (promo) {
    message.textContent = "Промокод не діє. Сума без знижки.";
  }
  document.getElementById("totalToPay").textContent = totalToPay.toFixed(2) + " грн";
}

promoInput.addEventListener("input", () => updatePayment(calculateTotal()));

function completeCheckoutProcess(name, phone, email, promo) {
  const subtotal = calculateTotal();
  const { discountAmount, totalToPay } = calculatePayment(subtotal, promo);
  const orderData = {
    customer: { name, phone, email },
    items: cart.map(item => ({
      id: item.id,
      title: item.title,
      quantity: item.quantity,
      price: item.price,
      cost: Number((item.price * item.quantity).toFixed(2))
    })),
    promoCode: promo || null,
    discountAmount,
    totalToPay,
    createdAt: new Date().toISOString()
  };

  // Навчальна імітація. Дані покупця не надсилаються на сервер.
  console.log("Замовлення сформовано (JSON)", JSON.stringify(orderData, null, 2));

  orderForm.reset();
  clearOrderFormDraft();
  clearCart();
  closeCartModal();
  alert(`Дякуємо, ${name}! Замовлення на суму ${totalToPay.toFixed(2)} грн сформовано.`);
}

// Після відновлення промокоду одразу перераховуємо суму.
restoreOrderFormDraft();
updateUI();
