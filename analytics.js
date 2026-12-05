// Яндекс.Метрика. Вставьте номер счётчика в config.js (metrikaId) — и он включится
// на всех страницах. Пока номер пустой, скрипт ничего не делает.
(function () {
  "use strict";

  var id = typeof SHOP_CONFIG === "object" && SHOP_CONFIG ? SHOP_CONFIG.metrikaId : "";
  if (!id) {
    return;
  }

  (function (window, document, tag, url, name) {
    window[name] = window[name] || function () {
      (window[name].a = window[name].a || []).push(arguments);
    };
    window[name].l = new Date().getTime();
    var script = document.createElement(tag);
    script.async = true;
    script.src = url;
    var first = document.getElementsByTagName(tag)[0];
    if (first && first.parentNode) {
      first.parentNode.insertBefore(script, first);
    }
  })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

  window.ym(String(id), "init", {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true,
  });

  // Цель для кнопки «Купить» и для успешного создания платежа.
  window.shopGoal = function (name) {
    if (typeof window.ym === "function") {
      window.ym(String(id), "reachGoal", name);
    }
  };
})();
