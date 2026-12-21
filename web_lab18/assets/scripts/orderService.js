// ЛР №18. У консолі DevTools виконайте runCopyExperiment().
function runCopyExperiment() {
  const originalOrder = {
    id: "ORD-100",
    createdAt: new Date(),
    customer: { address: { city: "Київ" } },
    items: [{ id: 3, rating: { rate: 4.7 } }],
    extraNote: undefined
  };

  const results = [];
  function testCopy(method, copy) {
    copy.customer.address.city = "Львів";
    copy.items[0].rating.rate = 1;
    results.push({
      "Спосіб": method,
      "Місто": originalOrder.customer.address.city,
      "Рейтинг": originalOrder.items[0].rating.rate,
      "Тип Date": copy.createdAt instanceof Date,
      "Є extraNote": Object.hasOwn(copy, "extraNote")
    });
    // Для наступного порівняння повертаємо початкові значення.
    originalOrder.customer.address.city = "Київ";
    originalOrder.items[0].rating.rate = 4.7;
  }

  testCopy("Spread", { ...originalOrder });
  testCopy("Object.assign", Object.assign({}, originalOrder));
  testCopy("JSON", JSON.parse(JSON.stringify(originalOrder)));
  testCopy("structuredClone", structuredClone(originalOrder));
  console.log("Оригінал до змін у копіях мав місто Київ і рейтинг 4.7.");
  console.table(results);
  return results;
}

function toSnakeCase(key) {
  return key.replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
}

function toCamelCase(key) {
  return key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

// Однаковий обхід вкладених даних для обох напрямків перетворення.
function convertKeys(data, rename) {
  if (Array.isArray(data)) return data.map(item => convertKeys(item, rename));
  if (data === null || typeof data !== "object" || data instanceof Date) return data;
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [rename(key), convertKeys(value, rename)])
  );
}

function convertKeysToSnakeCase(data) {
  return convertKeys(data, toSnakeCase);
}

function convertKeysToCamelCase(data) {
  return convertKeys(data, toCamelCase);
}

// Працюємо зі звичайними об'єктами й масивами DTO. WeakSet запобігає повторним обходам.
function deepFreeze(value, visited = new WeakSet()) {
  if (value === null || typeof value !== "object" || visited.has(value)) return value;
  visited.add(value);
  for (const child of Object.values(value)) deepFreeze(child, visited);
  return Object.freeze(value);
}

// Нові та змінені поля плоского об'єкта налаштувань.
function diffObjects(prevObj, nextObj) {
  return Object.fromEntries(
    Object.entries(nextObj).filter(([key, value]) =>
      !Object.hasOwn(prevObj, key) || !Object.is(prevObj[key], value)
    )
  );
}

function withoutNulls(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== null));
}

function positiveInteger(value) {
  if (typeof value !== "number" && typeof value !== "string") return null;
  const text = String(value).trim();
  const number = /^\d+$/.test(text) ? Number.parseInt(text, 10) : NaN;
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

function prepareOrderItem({ id, quantity = 1, price }) {
  const validId = typeof id === "string" ? id.trim() : positiveInteger(id);
  if (!validId) throw new Error("Товар не має коректного ідентифікатора.");
  const count = positiveInteger(quantity);
  const text = typeof price === "number" || typeof price === "string" ? String(price).trim() : "";
  const cost = /^\d+(\.\d+)?$/.test(text) ? Number.parseFloat(text) : NaN;
  if (count === null) throw new Error(`Некоректна кількість товару з ID ${id}.`);
  if (!Number.isFinite(cost) || cost < 0) throw new Error(`Некоректна ціна товару з ID ${id}.`);
  return { productId: id, quantity: count, clientUnitCost: Number(cost.toFixed(2)) };
}

class OrderProcessingService {
  constructor({
    apiEndpoint = "https://api.techshop.ua/v1/orders",
    allowedPaymentMethods = ["card_online", "cash_on_delivery", "apple_pay"],
    currency = "UAH"
  } = {}) {
    if (!allowedPaymentMethods.length) throw new Error("Потрібен хоча б один спосіб оплати.");
    this.apiEndpoint = apiEndpoint;
    this.currency = currency;
    this.allowedPaymentMethods = Object.freeze([...allowedPaymentMethods]);
  }

  sanitizeProductForCart(product) {
    const { description, rating, ...cartSnapshot } = product;
    const { id, title, price } = cartSnapshot;
    return { id, title, price };
  }

  buildOrderDTO(rawFormData, rawCartItems) {
    const safeCart = structuredClone(rawCartItems);
    if (!Array.isArray(safeCart) || !safeCart.length) {
      throw new Error("Неможливо оформити порожнє замовлення.");
    }

    const {
      client_name: rawName = "", client_phone: rawPhone = "",
      client_email: rawEmail = "", delivery_city: rawCity = "",
      delivery_branch: rawBranch = "", payment_type: rawPayment = "card_online",
      order_comment: rawComment = "", promo_code: rawPromo = ""
    } = rawFormData ?? {};

    const customer = {
      fullName: rawName.trim().replace(/\s+/g, " "),
      phone: rawPhone.replace(/[\s()-]/g, ""),
      email: rawEmail.trim().toLowerCase()
    };
    if (!customer.fullName || !/^\+?\d{10,15}$/.test(customer.phone)) {
      throw new Error("Перевірте ім’я та номер телефону покупця.");
    }
    const city = rawCity.trim();
    if (!city) throw new Error("Укажіть місто доставки.");
    const branchId = positiveInteger(rawBranch);
    if (String(rawBranch ?? "").trim() && branchId === null) {
      throw new Error("Номер відділення має бути додатним цілим числом.");
    }

    const paymentMethod = this.allowedPaymentMethods.includes(rawPayment)
      ? rawPayment : this.allowedPaymentMethods[0];
    const order = withoutNulls({
      customer,
      delivery: withoutNulls({ city, branchId }),
      paymentMethod,
      comment: rawComment?.trim() || null,
      promoCode: rawPromo?.trim().toUpperCase() || null,
      items: safeCart.map(prepareOrderItem),
      currency: this.currency,
      clientTimestamp: new Date().toISOString()
    });
    return deepFreeze(convertKeysToSnakeCase(order));
  }

  prepareRequestPayload(orderDTO) {
    return {
      url: this.apiEndpoint,
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        "Accept": "application/json"
      },
      body: JSON.stringify(orderDTO)
    };
  }

  parseServerResponse(rawJsonResponse) {
    const status = rawJsonResponse?.status ?? 500;
    if (rawJsonResponse?.success !== true || Object.hasOwn(rawJsonResponse, "error")) {
      return {
        success: false, status,
        error: rawJsonResponse?.error?.message ?? "Помилка обробки замовлення сервером."
      };
    }
    const data = convertKeysToCamelCase(rawJsonResponse.data);
    const orderId = data?.orderId ?? "UNKNOWN";
    return {
      success: true, orderId, status,
      confirmationMessage: `Замовлення №${orderId} успішно сформовано.`
    };
  }
}
