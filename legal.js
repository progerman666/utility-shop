// Подстановка реквизитов продавца в юридические страницы и подвал сайта.
// Данные берутся из SHOP_CONFIG.seller (config.js). Заполните их перед публикацией.
(function () {
  "use strict";

  const config = typeof SHOP_CONFIG === "object" && SHOP_CONFIG ? SHOP_CONFIG : {};
  const seller = config.seller || {};
  const MISSING = "—";

  const fields = [
    "name",
    "status",
    "inn",
    "regLine",
    "email",
    "phone",
    "siteUrl",
    "taxRegime",
  ];

  const values = {};
  fields.forEach(function (key) {
    const value = typeof seller[key] === "string" ? seller[key].trim() : "";
    values[key] = value;
  });

  function markMissing(node) {
    node.textContent = MISSING;
    node.classList.add("legal-missing");
    node.setAttribute("title", "Заполните реквизиты в файле config.js");
  }

  function apply() {
    document.querySelectorAll("[data-legal]").forEach(function (node) {
      const key = node.getAttribute("data-legal");

      if (key === "emailLink") {
        if (values.email) {
          node.setAttribute("href", "mailto:" + values.email);
        } else {
          node.removeAttribute("href");
        }
        return;
      }

      if (key === "siteLink") {
        if (values.siteUrl) {
          node.setAttribute("href", values.siteUrl);
          node.textContent = values.siteUrl;
        } else {
          node.textContent = MISSING;
          node.classList.add("legal-missing");
        }
        return;
      }

      if (key === "legalUpdated") {
        node.textContent = config.legalUpdated || MISSING;
        return;
      }

      const value = values[key];
      if (value) {
        node.textContent = value;
      } else {
        markMissing(node);
      }
    });

    document.querySelectorAll("[data-seller-email]").forEach(function (node) {
      if (values.email) {
        node.setAttribute("href", "mailto:" + values.email);
        node.textContent = values.email;
      } else {
        node.removeAttribute("href");
        node.textContent = MISSING;
      }
    });

    if (!values.name || !values.inn || !values.email) {
      console.warn(
        "Utility Shop: заполните реквизиты продавца в site/config.js (name, inn, email и остальные поля)."
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
