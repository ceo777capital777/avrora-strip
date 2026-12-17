const events = [
  {
    id: 'velvet', name: 'Velvet Hour', category: 'show', label: 'Шоу-программа',
    image: 'assets/velvet.jpg', video: 'assets/club.mp4', offset: 0, time: '23:30', price: 3500,
    summary: 'Сценическое шоу и DJ-сет после полуночи.',
    description: 'Вечер открывает сольный номер на главной сцене. После шоу — DJ-сет с диско и хаусом.',
  },
  {
    id: 'rouge', name: 'Rouge Room', category: 'show', label: 'Шоу-программа',
    image: 'assets/rouge-poster.jpg', video: 'assets/rouge-room.mp4', offset: 1, time: '00:00', price: 4200,
    summary: 'Танцевальные номера под живой вокал.',
    description: 'Красный свет, живой вокал и сольные танцевальные номера. Шоу начинается в полночь после открытия дверей.',
  },
  {
    id: 'after', name: 'After Dark', category: 'dj', label: 'DJ-сет',
    image: 'assets/after-dark-poster.jpg', video: 'assets/after-dark.mp4', offset: 7, time: '23:00', price: 2800,
    summary: 'Ночной сет с хаусом и электроникой.',
    description: 'Хаус, электроника и приглашённый DJ. Танцпол открыт до утра.',
  },
];

const moscowDay = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
}).format();
const firstFriday = new Date(moscowDay + 'T00:00:00Z');
firstFriday.setUTCDate(firstFriday.getUTCDate() + (5 - firstFriday.getUTCDay() + 7) % 7);
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', weekday: 'short', timeZone: 'UTC',
});
const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
});
const formattedDate = (event) => {
  const date = new Date(firstFriday);
  date.setUTCDate(date.getUTCDate() + event.offset);
  return dateFormat.format(date);
};

const config = window.nocturneConfig;
const galleryVideos = config.galleryVideos ?? [];
const modal = document.querySelector('#modal');
const content = document.querySelector('#modal-content');
const eventList = document.querySelector('#event-list');
const previewMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const previewObserver = new IntersectionObserver((entries) => {
  for (const { target: video, intersectionRatio } of entries) {
    if (!video.isConnected) continue;
    video.dataset.visible = String(intersectionRatio >= 0.4);
    syncPreview(video);
  }
}, { threshold: 0.4 });
let activeFilter = 'all';
let activePhotos = [];
let currentPhoto = 0;

function renderEvents() {
  for (const video of eventList.querySelectorAll('.preview-video')) {
    previewObserver.unobserve(video);
    video.pause();
  }
  eventList.innerHTML = events
    .filter((event) => activeFilter === 'all' || event.category === activeFilter)
    .map((event) => `
      <article class="event">
        <button class="event-media" type="button" data-event="${event.id}" aria-label="Подробнее о ${event.name}">
          <img src="${event.image}" alt="" loading="lazy">
          ${event.video ? `<video class="preview-video" data-src="${event.video}" aria-hidden="true" muted loop playsinline preload="none"></video>` : ''}
          <span class="event-date">${formattedDate(event)}</span>
        </button>
        <div class="event-body">
          <div class="eyebrow">${event.label}</div>
          <h3>${event.name}</h3>
          <p>${event.summary}</p>
          <div class="event-bottom">
            <strong>${rubles.format(event.price)}</strong>
            <button type="button" class="button button-outline" data-ticket="${event.id}">Купить билет <span class="glass-icon" aria-hidden="true"></span></button>
          </div>
        </div>
      </article>
    `).join('');

  eventList.querySelectorAll('.preview-video').forEach(watchPreview);
}

function watchPreview(video) {
  video.addEventListener('playing', () => video.classList.add('is-ready'), { once: true });
  previewObserver.observe(video);
}

function syncPreview(video) {
  if (previewMotion.matches || video.dataset.visible !== 'true') {
    video.pause();
    return;
  }
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  video.muted = true;
  video.play().catch(() => {});
}

previewMotion.addEventListener('change', () => {
  document.querySelectorAll('.preview-video').forEach(syncPreview);
});

function renderGallery(gallery) {
  const photos = config[gallery.dataset.gallery] ?? [];
  for (const [index, photo] of photos.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gallery-tile';
    button.dataset.photo = index;
    button.setAttribute('aria-label', 'Открыть кадр. ' + photo.alt);
    const image = new Image();
    image.src = photo.src;
    image.alt = '';
    image.loading = 'lazy';
    button.append(image);
    gallery.append(button);
  }
}

function renderGalleryVideos() {
  const grid = document.querySelector('.gallery-clips-grid');
  for (const [index, clip] of galleryVideos.entries()) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'gallery-tile gallery-clip';
    tile.dataset.video = index;
    tile.setAttribute('aria-label', `Смотреть видео: ${clip.title}${clip.sound ? ', со звуком' : ''}`);
    tile.innerHTML = '<img loading="lazy" alt=""><span class="gallery-video-label" aria-hidden="true"><i></i><small></small></span>';
    tile.querySelector('img').src = `assets/gallery/${clip.file}.jpg`;
    tile.querySelector('small').textContent = clip.sound ? `${clip.duration} · Со звуком` : clip.duration;
    grid.append(tile);
  }
}

function showDialog(markup) {
  content.innerHTML = markup;
  if (!modal.open) modal.showModal();
  modal.querySelector('[data-close]').focus();
}

function showEvent(event) {
  showDialog(`
    <p class="eyebrow">${event.label} · 18+</p>
    <h2 id="modal-title">${event.name}</h2>
    <p>${formattedDate(event)} · Двери в 22:00 · Начало в ${event.time}</p>
    <p>${event.description}</p>
    <div class="dialog-actions">
      <button class="button button-primary" data-ticket="${event.id}">Купить билет · ${rubles.format(event.price)}</button>
      <button class="button button-outline" data-book="${event.id}">Бронь стола <span class="glass-icon" aria-hidden="true"></span></button>
    </div>
  `);
}

function showTicket(event) {
  showDialog(`
    <p class="eyebrow">Демонстрационное оформление</p>
    <h2 id="modal-title">${event.name}</h2>
    <p>${formattedDate(event)} · ${event.time} · 18+</p>
    <form id="ticket-form">
      <label>Количество билетов <select name="quantity">
        <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option>
      </select></label>
      <p>Итого <strong><output aria-live="polite">${rubles.format(event.price)}</output></strong></p>
      <button class="button button-primary" type="submit">Оформить тестовый билет</button>
    </form>
  `);
  const form = document.querySelector('#ticket-form');
  const quantity = form.elements.quantity;
  form.addEventListener('change', () => {
    form.querySelector('output').value = rubles.format(event.price * Number(quantity.value));
  });
  form.addEventListener('submit', (submission) => {
    submission.preventDefault();
    const orderId = 'DEMO-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    showDialog(`
      <p class="eyebrow">${orderId}</p>
      <h2 id="modal-title">Тестовый билет оформлен</h2>
      <p>${event.name} · ${formattedDate(event)} · ${event.time}</p>
      <p>Билетов — ${quantity.value}. Тестовая сумма — ${rubles.format(event.price * Number(quantity.value))}.</p>
      <p>Деньги не списаны.</p>
      <button class="button button-outline" data-close>Готово</button>
    `);
  });
}

const bookingZones = {
  vip_box: 'VIP-ложа',
  vip_room: 'VIP-комната',
};

function showBooking(eventId, zoneId) {
  const zone = bookingZones[zoneId];
  const botName = config.telegramBot.trim().replace(/^@/, '');
  if (/^[A-Za-z0-9_]{5,32}$/.test(botName)) {
    const link = new URL('https://t.me/' + botName);
    if (zone) link.searchParams.set('start', zoneId);
    else if (eventId) link.searchParams.set('start', 'event_' + eventId);
    window.location.assign(link.href);
    return;
  }
  showDialog(`
    <p class="eyebrow">Демо · Telegram</p>
    <h2 id="modal-title">${zone || 'Бронь стола'}</h2>
    <p>Telegram-бот пока не подключён. Здесь можно попробовать выбор вечера и количества гостей.</p>
    <form id="booking-form">
      <label>Вечер <select name="event">${events.map((event) => `
        <option value="${event.id}" ${event.id === eventId ? 'selected' : ''}>${event.name} · ${formattedDate(event)}</option>
      `).join('')}</select></label>
      <label>Гостей <select name="guests"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label>
      <p><button class="button button-primary" type="submit">Проверить заявку</button></p>
    </form>
  `);
  const form = document.querySelector('#booking-form');
  form.addEventListener('submit', (submission) => {
    submission.preventDefault();
    const event = events.find(({ id }) => id === form.elements.event.value);
    const guests = form.elements.guests.value;
    showDialog(`
      <p class="eyebrow">Демонстрационная бронь</p>
      <h2 id="modal-title">Параметры заявки</h2>
      ${zone ? `<p>Зона — ${zone}</p>` : ''}
      <p>${event.name} · ${formattedDate(event)} · Гостей — ${guests}</p>
      <p>Заявка не отправлена. Отправка появится после подключения Telegram-бота.</p>
      <button class="button button-outline" data-close>Готово</button>
    `);
  });
}

function showVideo(clip) {
  showDialog(`
    <h2 id="modal-title">Видео из клуба</h2>
    <video controls playsinline preload="metadata"></video>
  `);
  const video = content.querySelector('video');
  if (clip) {
    content.querySelector('#modal-title').textContent = clip.title;
    video.poster = `assets/gallery/${clip.file}.jpg`;
    video.muted = !clip.sound;
    video.src = `assets/gallery/${clip.file}.mp4`;
  } else {
    video.poster = 'assets/hero.jpg';
    video.src = 'assets/club.mp4';
  }
  video.play().catch(() => {});
}

function showPhoto(gallery, index) {
  activePhotos = config[gallery.dataset.gallery];
  showDialog(`
    <h2 id="modal-title">${gallery.dataset.galleryTitle}</h2>
    <figure class="photo-viewer">
      <img alt="">
      <figcaption class="photo-caption" aria-live="polite"></figcaption>
      <div class="photo-controls" ${activePhotos.length < 2 ? 'hidden' : ''}>
        <button class="button button-outline" type="button" data-photo-step="-1" aria-label="Предыдущий кадр">←</button>
        <span class="photo-position" aria-hidden="true"></span>
        <button class="button button-outline" type="button" data-photo-step="1" aria-label="Следующий кадр">→</button>
      </div>
    </figure>
  `);
  updatePhoto(index);
}

function updatePhoto(index) {
  const total = activePhotos.length;
  currentPhoto = (index + total) % total;
  const photo = activePhotos[currentPhoto];
  const image = content.querySelector('.photo-viewer img');
  image.src = photo.src;
  content.querySelector('.photo-caption').textContent = total === 1
    ? photo.alt
    : `Кадр ${currentPhoto + 1} из ${total}. ${photo.alt}`;
  content.querySelector('.photo-position').textContent = `${currentPhoto + 1} / ${total}`;
}

document.addEventListener('click', (click) => {
  if (click.target === modal) {
    modal.close();
    return;
  }

  const control = click.target.closest('button');
  if (!control) return;

  if (control.hasAttribute('data-close')) modal.close();
  if (control.hasAttribute('data-video')) showVideo(galleryVideos[control.dataset.video]);
  if (control.hasAttribute('data-photo')) showPhoto(control.closest('[data-gallery]'), Number(control.dataset.photo));
  if (control.hasAttribute('data-photo-step')) updatePhoto(currentPhoto + Number(control.dataset.photoStep));
  if (control.hasAttribute('data-book')) showBooking(control.dataset.book, control.dataset.bookZone);
  if (control.dataset.event) showEvent(events.find(({ id }) => id === control.dataset.event));
  if (control.dataset.ticket) showTicket(events.find(({ id }) => id === control.dataset.ticket));

  if (control.dataset.filter) {
    activeFilter = control.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((filter) => {
      const active = filter === control;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    renderEvents();
  }
});

modal.addEventListener('keydown', (event) => {
  if (activePhotos.length < 2 || !content.querySelector('.photo-viewer')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    updatePhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

modal.addEventListener('close', () => {
  content.querySelector('video')?.pause();
  content.replaceChildren();
});

document.querySelectorAll('.bar-visual .preview-video').forEach(watchPreview);
renderEvents();
document.querySelectorAll('[data-gallery]').forEach(renderGallery);
renderGalleryVideos();
