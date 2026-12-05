(function () {
  "use strict";

  const rubles = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  });

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(value) {
    return rubles.format(value);
  }

  function buyButton(url, label) {
    if (url) {
      return (
        '<a class="btn btn-buy" href="' + escapeHtml(url) + '" target="_blank" rel="noopener">' +
        label +
        "</a>"
      );
    }
    return (
      '<button class="btn btn-buy" type="button" disabled title="Ссылка на оплату не настроена">' +
      label +
      "</button>"
    );
  }

  function renderCatalog() {
    const grid = document.getElementById("catalog-grid");
    grid.innerHTML = PRODUCTS.map(function (product) {
      const features = product.features
        .map(function (item) {
          return "<li>" + escapeHtml(item) + "</li>";
        })
        .join("");
      return (
        '<article class="card">' +
        '<span class="pill">' + product.tests + " автотестов</span>" +
        "<h3>" + escapeHtml(product.name) + "</h3>" +
        "<p>" + escapeHtml(product.description) + "</p>" +
        "<ul>" + features + "</ul>" +
        '<div class="card-footer">' +
        '<span class="price">' + formatPrice(product.price) + "</span>" +
        buyButton(SHOP_CONFIG.checkoutUrls[product.id], "Купить") +
        "</div>" +
        "</article>"
      );
    }).join("");
  }

  function renderBundle() {
    const total = PRODUCTS.reduce(function (sum, product) {
      return sum + product.price;
    }, 0);
    const saving = total - BUNDLE.price;
    document.getElementById("bundle-box").innerHTML =
      "<div>" +
      "<h3>" + escapeHtml(BUNDLE.name) + "</h3>" +
      "<p>Все четыре утилиты одним архивом. Отдельно они стоят " +
      formatPrice(total) +
      ", в пакете экономия " +
      formatPrice(saving) +
      ".</p>" +
      "</div>" +
      '<div class="card-footer">' +
      '<span class="old-price">' + formatPrice(total) + "</span>" +
      '<span class="price">' + formatPrice(BUNDLE.price) + "</span>" +
      buyButton(SHOP_CONFIG.bundleCheckoutUrl, "Купить пакет") +
      "</div>";
  }

  function renderSupport() {
    const link = document.getElementById("support");
    if (SHOP_CONFIG.supportEmail) {
      link.href = "mailto:" + SHOP_CONFIG.supportEmail;
      link.textContent = SHOP_CONFIG.supportEmail;
      link.hidden = false;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderCatalog();
    renderBundle();
    renderSupport();
    document.getElementById("year").textContent = String(new Date().getFullYear());
  });
})();
