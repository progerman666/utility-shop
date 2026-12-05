// Логика лендинга: каталог, пакет, оформление покупки через ЮKassa.
(function () {
  "use strict";

  const config = typeof SHOP_CONFIG === "object" && SHOP_CONFIG ? SHOP_CONFIG : {};
  const products = typeof PRODUCTS === "object" && PRODUCTS ? PRODUCTS : [];
  const bundle = typeof BUNDLE === "object" && BUNDLE ? BUNDLE : { id: "all-products", name: "Пакет", price: 0 };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const ORDER_KEY = "utility-shop-order";
  const EMAIL_KEY = "utility-shop-email";

  const rubles = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  });

  const dialogState = { productId: null };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(value) {
    return rubles.format(Number(value) || 0);
  }

  function findProduct(id) {
    return products.filter(function (item) {
      return item.id === id;
    })[0];
  }

  function apiBase() {
    return typeof config.apiBase === "string" ? config.apiBase.replace(/\/+$/, "") : "";
  }

  function checkoutLink(id) {
    if (id === bundle.id) {
      return config.bundleCheckoutUrl || "";
    }
    return (config.checkoutUrls || {})[id] || "";
  }

  function buyButton(id) {
    const label = "Купить";
    if (apiBase()) {
      return '<button class="btn btn-buy" type="button" data-buy="' + escapeHtml(id) + '">' + label + "</button>";
    }
    const link = checkoutLink(id);
    if (link) {
      return (
        '<a class="btn btn-buy" href="' +
        escapeHtml(link) +
        '" target="_blank" rel="noopener">' +
        label +
        "</a>"
      );
    }
    return (
      '<button class="btn btn-buy" type="button" disabled title="Оплата ещё не подключена">' +
      label +
      "</button>"
    );
  }

  function renderCatalog() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) {
      return;
    }
    grid.innerHTML = products
      .map(function (product) {
        const features = product.features
          .map(function (item) {
            return "<li>" + escapeHtml(item) + "</li>";
          })
          .join("");
        return (
          '<article class="card">' +
          '<div class="card-head">' +
          '<span class="card-tag">' + escapeHtml(product.tag || "Программа") + "</span>" +
          '<span class="pill">Без установки</span>' +
          "</div>" +
          "<h3>" + escapeHtml(product.name) + "</h3>" +
          '<p class="card-desc">' + escapeHtml(product.description) + "</p>" +
          '<ul class="card-features">' + features + "</ul>" +
          '<div class="card-footer">' +
          '<div class="price-block">' +
          '<span class="price">' + formatPrice(product.price) + "</span>" +
          '<span class="price-note">разово, без подписки</span>' +
          "</div>" +
          buyButton(product.id) +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderBundle() {
    const box = document.getElementById("bundle-box");
    if (!box) {
      return;
    }
    const list = products
      .map(function (product) {
        return "<li>" + escapeHtml(product.name) + "</li>";
      })
      .join("");

    box.innerHTML =
      '<div class="bundle-main">' +
      "<h2>" + escapeHtml(bundle.name) + "</h2>" +
      "<p>Все четыре программы одним архивом: один платёж, один архив, инструкции внутри.</p>" +
      '<ul class="bundle-list">' + list + "</ul>" +
      "</div>" +
      '<div class="bundle-side">' +
      '<span class="price">' + formatPrice(bundle.price) + "</span>" +
      buyButton(bundle.id) +
      '<span class="bundle-side-note">Оплата через ЮKassa: карта, СБП или ЮMoney. Архив и чек приходят на e-mail.</span>' +
      "</div>";
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = value;
    });
  }

  function renderSupport() {
    const link = document.getElementById("support");
    if (link && config.supportEmail) {
      link.href = "mailto:" + config.supportEmail;
      link.textContent = "Поддержка: " + config.supportEmail;
      link.hidden = false;
    }
  }



  function showError(message) {
    const box = document.getElementById("checkout-error");
    if (!box) {
      return;
    }
    box.textContent = message;
    box.hidden = !message;
  }

  function closeDialog() {
    const dialog = document.getElementById("checkout-dialog");
    if (!dialog) {
      return;
    }
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    dialogState.productId = null;
  }

  function openCheckout(id) {
    const dialog = document.getElementById("checkout-dialog");
    if (!dialog) {
      return;
    }
    const product = id === bundle.id ? bundle : findProduct(id);
    if (!product) {
      return;
    }
    if (!apiBase()) {
      const link = checkoutLink(id);
      if (link) {
        window.open(link, "_blank", "noopener");
      }
      return;
    }

    dialogState.productId = id;
    if (typeof window.shopGoal === "function") {
      window.shopGoal("checkout_open");
    }
    const productLabel = document.getElementById("checkout-product");
    if (productLabel) {
      productLabel.textContent = product.name + " — " + formatPrice(product.price);
    }
    showError("");

    const emailInput = document.getElementById("checkout-email");
    const consent = document.getElementById("checkout-consent");
    if (emailInput) {
      emailInput.value = localStorage.getItem(EMAIL_KEY) || "";
    }
    if (consent) {
      consent.checked = false;
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    if (emailInput) {
      window.setTimeout(function () {
        emailInput.focus();
      }, 50);
    }
  }


  function handleSubmit(event) {
    event.preventDefault();
    const dialog = document.getElementById("checkout-dialog");
    const emailInput = document.getElementById("checkout-email");
    const consent = document.getElementById("checkout-consent");
    const submit = document.getElementById("checkout-submit");
    if (!dialog || !emailInput || !consent || !submit) {
      return;
    }

    const email = emailInput.value.trim();
    if (!EMAIL_RE.test(email)) {
      showError("Проверьте e-mail: на него придёт чек и архив.");
      emailInput.focus();
      return;
    }
    if (!consent.checked) {
      showError("Нужно согласие с офертой и политикой конфиденциальности.");
      return;
    }
    if (!dialogState.productId) {
      showError("Выберите товар заново.");
      return;
    }

    const originalText = submit.textContent;
    submit.disabled = true;
    submit.textContent = "Создаём платёж…";
    showError("");

    fetch(apiBase() + "/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: dialogState.productId,
        email: email,
        consent: true,
      }),
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            if (!response.ok) {
              throw new Error(data.error || "Не удалось создать платёж. Попробуйте позже.");
            }
            return data;
          });
      })
      .then(function (data) {
        if (!data.confirmationUrl) {
          throw new Error("Платёжная система не вернула ссылку на оплату.");
        }
        localStorage.setItem(EMAIL_KEY, email);
        if (typeof window.shopGoal === "function") {
          window.shopGoal("checkout_success");
        }
        try {
          sessionStorage.setItem(
            ORDER_KEY,
            JSON.stringify({
              orderId: data.orderId,
              accessToken: data.accessToken,
              productId: dialogState.productId,
              email: email,
              createdAt: Date.now(),
            })
          );
        } catch (error) {
          // Приватный режим может запрещать sessionStorage — тогда страница «спасибо» просто не покажет ссылку.
        }
        window.location.href = data.confirmationUrl;
      })
      .catch(function (error) {
        showError(error.message || "Ошибка сети. Попробуйте ещё раз.");
        submit.disabled = false;
        submit.textContent = originalText;
      });
  }

  function wireEvents() {
    document.addEventListener("click", function (event) {
      const buy = event.target.closest("[data-buy]");
      if (buy) {
        event.preventDefault();
        openCheckout(buy.getAttribute("data-buy"));
      }
    });

    const form = document.getElementById("checkout-form");
    if (form) {
      form.addEventListener("submit", handleSubmit);
    }

    const cancel = document.getElementById("checkout-cancel");
    if (cancel) {
      cancel.addEventListener("click", closeDialog);
    }

    const dialog = document.getElementById("checkout-dialog");
    if (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) {
          closeDialog();
        }
      });
    }
  }

  function initRequestForm() {
    const form = document.getElementById("request-form");
    if (!form) {
      return;
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const nameInput = document.getElementById("request-name");
      const contactInput = document.getElementById("request-contact");
      const serviceInput = document.getElementById("request-service");
      const detailsInput = document.getElementById("request-details");
      const errorBox = document.getElementById("request-error");
      if (!nameInput || !contactInput || !serviceInput || !errorBox) {
        return;
      }

      const name = nameInput.value.trim();
      const contact = contactInput.value.trim();
      const service = serviceInput.value;
      const details = detailsInput ? detailsInput.value.trim() : "";

      function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = !message;
      }

      showError("");
      if (name.length < 2) {
        showError("Напишите, как к вам обращаться.");
        nameInput.focus();
        return;
      }
      if (contact.length < 4) {
        showError("Оставьте телефон или ник в Telegram, чтобы я мог ответить.");
        contactInput.focus();
        return;
      }

      const body =
        "Заявка с сайта Utility Shop\n\n" +
        "Имя: " + name + "\n" +
        "Контакт: " + contact + "\n" +
        "Услуга: " + service + "\n" +
        "Объём и срок: " + (details || "не указано") + "\n";

      const seller = config.seller || {};
      const email = typeof seller.email === "string" ? seller.email.trim() : "";
      const telegram = typeof config.telegram === "string" ? config.telegram.replace(/^@/, "").trim() : "";

      if (email) {
        window.location.href =
          "mailto:" + email +
          "?subject=" + encodeURIComponent("Заявка: " + service) +
          "&body=" + encodeURIComponent(body);
        if (typeof window.shopGoal === "function") {
          window.shopGoal("request_sent");
        }
        return;
      }

      if (telegram) {
        window.open("https://t.me/" + telegram + "?text=" + encodeURIComponent(body), "_blank", "noopener");
        if (typeof window.shopGoal === "function") {
          window.shopGoal("request_sent");
        }
        return;
      }

      showError("Контакт для заявок ещё не настроен. Напишите, пожалуйста, на почту поддержки из подвала сайта.");
    });
  }

  function init() {
    renderCatalog();
    renderBundle();
    renderSupport();
    initRequestForm();
    setText("[data-bundle-price]", formatPrice(bundle.price));
    const year = document.getElementById("year");
    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
    wireEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
