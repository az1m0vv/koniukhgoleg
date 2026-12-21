// ЛР №16. Чернетка замовлення належить поточній вкладці.
const DRAFT_ORDER_KEY = "techshop_order_draft";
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
    for (const field of orderForm.querySelectorAll("[name]")) {
      // У чернетці з ЛР №17 назви полів збігаються з їхніми id.
      const value = draft[field.name] ?? draft[field.id];
      if (typeof value !== "string") continue;
      if (field.name === "payment_type" && !orderService.allowedPaymentMethods.includes(value)) continue;
      field.value = value;
    }
  } catch (error) {
    if (error instanceof SyntaxError) clearOrderFormDraft();
    console.warn("Не вдалося відновити чернетку.", error.name);
  }
}

// 5. Помилка з'являється саме під полем, яке потрібно виправити.
function setError(input, message) {
  const errorId = input.getAttribute("aria-describedby");
  document.getElementById(errorId).textContent = message;
  input.setAttribute("aria-invalid", message !== "");
}

function validateCheckoutForm(data) {
  const name = data.client_name.trim().replace(/\s+/g, " ");
  const phone = data.client_phone.replace(/[\s()-]/g, "");
  const email = data.client_email.trim().toLowerCase();
  const words = name.split(" ");
  const namePattern = /^\p{L}+(?:['’ʼ-]\p{L}+)*$/u;
  const validName = words.length >= 2 && words.every(word => word.length >= 2 && namePattern.test(word));
  const phonePattern = /^\+?380\d{9}$/;
  const emailPattern = /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

  setError(orderForm.elements.client_name,
    validName ? "" : "Введіть ім’я та прізвище, щонайменше по дві літери.");
  setError(orderForm.elements.client_phone,
    phonePattern.test(phone) ? "" : "Введіть номер у форматі +380971234567.");
  setError(orderForm.elements.client_email,
    emailPattern.test(email) ? "" : "Введіть адресу на зразок user@mail.com.");

  setError(orderForm.elements.delivery_city,
    data.delivery_city.trim() ? "" : "Укажіть місто доставки.");
  const branch = orderForm.elements.delivery_branch;
  const validBranch = branch.validity.valid && (!branch.value || positiveInteger(branch.value) !== null);
  setError(branch, validBranch ? "" : "Укажіть ціле число від 1.");

  const firstError = orderForm.querySelector('[aria-invalid="true"]');
  if (firstError) firstError.focus();
  return !firstError;
}

orderForm.addEventListener("input", event => {
  document.getElementById("checkoutError").textContent = "";
  saveOrderFormDraft();
  if (event.target.getAttribute("aria-invalid") === "true") setError(event.target, "");
});

// Локальний розрахунок суми з ЛР №15. Знижка діє для SALE10.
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

// Результат залишається у відкритому вікні до закриття користувачем.
const orderResult = document.getElementById("orderResult");
const dtoPreviewOutput = document.getElementById("dtoPreviewOutput");
const copyDtoStatus = document.getElementById("copyDtoStatus");
const orderStatus = document.getElementById("orderStatus");
const cartTitle = document.getElementById("cartTitle");

function showOrderPreview(confirmation, dto) {
  const total = document.getElementById("totalToPay").textContent;
  cartTitle.textContent = "Ваше замовлення";
  orderStatus.textContent = confirmation + " Сума " + total + ".";
  dtoPreviewOutput.textContent = JSON.stringify(dto, null, 2);
  orderResult.querySelector("details").open = true;
  orderResult.hidden = false;
  cartOverlay.classList.add("show-order");
  cartOverlay.querySelector(".modal-window").scrollTop = 0;
  dtoPreviewOutput.scrollTop = 0;
  closeBtn.focus({ preventScroll: true });
}

function resetOrderPreview() {
  cartTitle.textContent = "Ваш Кошик";
  cartOverlay.classList.remove("show-order");
  orderResult.hidden = true;
  dtoPreviewOutput.textContent = "";
  orderStatus.textContent = "";
  copyDtoStatus.textContent = "";
}

document.getElementById("copyDtoBtn").addEventListener("click", async () => {
  const json = dtoPreviewOutput.textContent;
  if (!json) return;
  try {
    await navigator.clipboard.writeText(json);
    copyDtoStatus.textContent = "JSON скопійовано.";
  } catch {
    orderResult.querySelector("details").open = true;
    const range = document.createRange();
    range.selectNodeContents(dtoPreviewOutput);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyDtoStatus.textContent = "Виділений JSON можна скопіювати вручну.";
  }
});

// Після відновлення промокоду одразу перераховуємо суму.
restoreOrderFormDraft();
updateUI();
