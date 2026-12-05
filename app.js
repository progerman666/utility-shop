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
    const total = products.reduce(function (sum, product) {
      return sum + product.price;
    }, 0);
    const saving = Math.max(total - bundle.price, 0);
    const list = products
      .map(function (product) {
        return "<li>" + escapeHtml(product.name) + "</li>";
      })
      .join("");

    box.innerHTML =
      '<div class="bundle-main">' +
      '<span class="bundle-badge">Выгоднее на ' + formatPrice(saving) + "</span>" +
      "<h2>" + escapeHtml(bundle.name) + "</h2>" +
      "<p>Все четыре программы одним архивом. Отдельно они стоят " + formatPrice(total) +
      ", в пакете — " + formatPrice(bundle.price) + ". Один платёж, один архив, все обновления внутри.</p>" +
      '<ul class="bundle-list">' + list + "</ul>" +
      "</div>" +
      '<div class="bundle-side">' +
      '<span class="old-price">' + formatPrice(total) + "</span>" +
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

  function init() {
    renderCatalog();
    renderBundle();
    renderSupport();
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
