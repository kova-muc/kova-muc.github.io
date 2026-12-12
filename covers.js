/* ===== ОБЛОЖКИ ИЗ ЯНДЕКС МУЗЫКИ И SOUNDCLOUD =====
   У карточки в index.html можно указать:
     data-yandex="ссылка на картинку обложки с avatars.yandex.net"
     data-soundcloud="ссылка на страницу трека в SoundCloud"
   Если href карточки уже ведёт на SoundCloud, ничего добавлять не нужно.
   Если загрузить не получилось, остаётся локальная картинка из covers/. */
(function () {
  const SIZE = "400x400";

  /* меняем картинку, при ошибке возвращаем локальную */
  function setCover(img, url) {
    const local = img.getAttribute("src");
    img.onerror = () => {
      img.onerror = null;
      img.src = local;
    };
    img.src = url;
  }

  /* ссылка Яндекса: приводим к https и нужному размеру */
  function yandexUrl(url) {
    url = url.trim().replace(/%%$/, SIZE).replace(/\/\d+x\d+$/, "/" + SIZE);
    return /^https?:\/\//.test(url) ? url : "https://" + url;
  }

  document.querySelectorAll(".track-card").forEach((card) => {
    const img = card.querySelector("img");
    if (!img) return;

    if (card.dataset.yandex) {
      setCover(img, yandexUrl(card.dataset.yandex));
      return;
    }

    const href = card.getAttribute("href") || "";
    const track = card.dataset.soundcloud ||
      (href.startsWith("https://soundcloud.com/") ? href : "");
    if (!track) return;

    fetch("https://soundcloud.com/oembed?format=json&url=" +
          encodeURIComponent(track.split("?")[0]))
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        if (data.thumbnail_url) setCover(img, data.thumbnail_url);
      })
      .catch(() => {}); /* остаётся локальная обложка */
  });
})();
