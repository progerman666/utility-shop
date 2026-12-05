// Настройки магазина.
// 1) apiBase — адрес сервера оплаты из папки server (например "https://shop.example.ru").
//    Если он указан, кнопка «Купить» спрашивает e-mail и создаёт платёж через ЮKassa.
// 2) Если apiBase пустой, используются прямые платёжные ссылки из checkoutUrls
//    (их можно создать в личном кабинете ЮKassa). Пустая строка отключает кнопку.
// 3) seller — реквизиты продавца. Они автоматически подставляются в оферту,
//    политику конфиденциальности и подвал сайта. Заполните все поля перед публикацией.
//    Пример для ИП:
//      name: "ИП Иванов Иван Иванович",
//      status: "Индивидуальный предприниматель",
//      inn: "770123456789",
//      regLine: "ОГРНИП 320123456789012",
//      email: "shop@example.ru",
//      phone: "+7 900 000-00-00",
//      siteUrl: "https://shop.example.ru",
//      taxRegime: "Продавец применяет упрощённую систему налогообложения."
//    Для самозанятого в regLine укажите: "Плательщик налога на профессиональный доход".
//    Для ООО: status "Общество с ограниченной ответственностью", regLine "ОГРН ...".
const SHOP_CONFIG = {
  apiBase: "",
  metrikaId: "",
  telegram: "",
  supportEmail: "",
  bundleCheckoutUrl: "",
  checkoutUrls: {
    "photo-squeeze": "",
    "folder-tidy": "",
    "duplicate-finder": "",
    "bulk-rename": "",
  },
  seller: {
    name: "",
    status: "",
    inn: "",
    regLine: "",
    email: "",
    phone: "",
    siteUrl: "",
    taxRegime: "",
  },
  legalUpdated: "05.12.2026",
};
