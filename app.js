(function () {
  'use strict';

  var TARIFFS_BY_ZONE = {
    'STANDART': [
      '1 час — 100 ₽',
      '3 часа — 250 ₽',
      '5 часов — 400 ₽',
      'Ночь (23:00–07:00) — 75 ₽/ч'
    ],
    'VIP ROOM': [
      '1 час — 140 ₽',
      '3 часа — 400 ₽',
      '5 часов — 600 ₽',
      'Ночь (23:00–07:00) — 100 ₽/ч'
    ],
    'PLAYSTATION 5': [
      '1 час — 200 ₽',
      '3 часа — 500 ₽',
      '5 часов — 900 ₽',
      'Ночь (23:00–07:00) — 1400 ₽'
    ]
  };

  // --- Мобильное меню ---
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');
  var navLinks = document.querySelectorAll('.nav-link');

  function closeMobileNav() {
    if (!navToggle || !mainNav) return;
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });
  }

  // --- Модальное окно бронирования ---
  var modal = document.getElementById('booking-modal');
  var modalCloseBtn = document.getElementById('modal-close');
  var openButtons = document.querySelectorAll('[data-open-booking]');
  var bookingForm = document.getElementById('booking-form');
  var tgPreview = document.getElementById('tg-preview');
  var tgMessage = document.getElementById('tg-message');
  var resetBtn = document.getElementById('booking-reset');
  var doneBtn = document.getElementById('booking-done');

  var zoneSelect = document.getElementById('booking-zone');
  var tariffSelect = document.getElementById('booking-tariff');
  var dateTimeInput = document.getElementById('booking-datetime');
  var seatsInput = document.getElementById('booking-seats');
  var nameInput = document.getElementById('booking-name');
  var phoneInput = document.getElementById('booking-phone');
  var commentInput = document.getElementById('booking-comment');
  var consentPd = document.getElementById('consent-pd');
  var consentPromo = document.getElementById('consent-promo');

  var errorZone = document.getElementById('error-zone');
  var errorTariff = document.getElementById('error-tariff');
  var errorDateTime = document.getElementById('error-datetime');
  var errorSeats = document.getElementById('error-seats');
  var errorName = document.getElementById('error-name');
  var errorPhone = document.getElementById('error-phone');
  var errorConsent = document.getElementById('error-consent');

  var lastTriggerEl = null;

  function populateTariffs(zone, preferredTariff) {
    if (!tariffSelect) return;
    var list = TARIFFS_BY_ZONE[zone] || TARIFFS_BY_ZONE['STANDART'];
    tariffSelect.innerHTML = '';

    list.forEach(function (item) {
      var option = document.createElement('option');
      option.value = item;
      option.textContent = item;
      tariffSelect.appendChild(option);
    });

    if (preferredTariff && list.indexOf(preferredTariff) !== -1) {
      tariffSelect.value = preferredTariff;
    }
  }

  function toLocalInputIso(dateObj) {
    var pad = function (n) {
      return String(n).padStart(2, '0');
    };
    return (
      dateObj.getFullYear() + '-' +
      pad(dateObj.getMonth() + 1) + '-' +
      pad(dateObj.getDate()) + 'T' +
      pad(dateObj.getHours()) + ':' +
      pad(dateObj.getMinutes())
    );
  }

  function syncDateTimeLimits() {
    if (!dateTimeInput) return;
    var now = new Date();
    now.setSeconds(0, 0);
    dateTimeInput.min = toLocalInputIso(now);

    if (!dateTimeInput.value) {
      var defaultVisit = new Date(now.getTime() + 30 * 60 * 1000);
      dateTimeInput.value = toLocalInputIso(defaultVisit);
    }
  }

  function clearErrors() {
    var errorNodes = [
      errorZone,
      errorTariff,
      errorDateTime,
      errorSeats,
      errorName,
      errorPhone,
      errorConsent
    ];
    errorNodes.forEach(function (node) {
      if (node) node.textContent = '';
    });

    var inputs = [zoneSelect, tariffSelect, dateTimeInput, seatsInput, nameInput, phoneInput];
    inputs.forEach(function (input) {
      if (input) input.classList.remove('is-invalid');
    });
  }

  function openModal(zone, tariff) {
    if (!modal) return;
    closeMobileNav();
    lastTriggerEl = document.activeElement;

    if (zone && TARIFFS_BY_ZONE[zone] && zoneSelect) {
      zoneSelect.value = zone;
    }
    populateTariffs(zoneSelect ? zoneSelect.value : 'STANDART', tariff);
    syncDateTimeLimits();
    clearErrors();

    if (bookingForm) bookingForm.hidden = false;
    if (tgPreview) tgPreview.hidden = true;

    modal.hidden = false;
    document.body.classList.add('is-locked');

    if (nameInput) {
      setTimeout(function () {
        nameInput.focus();
      }, 30);
    }
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('is-locked');

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  openButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var zone = btn.getAttribute('data-zone') || 'STANDART';
      var tariff = btn.getAttribute('data-tariff') || '';
      openModal(zone, tariff);
    });
  });

  if (zoneSelect) {
    zoneSelect.addEventListener('change', function () {
      populateTariffs(zoneSelect.value);
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (doneBtn) {
    doneBtn.addEventListener('click', closeModal);
  }

  if (resetBtn && bookingForm && tgPreview) {
    resetBtn.addEventListener('click', function () {
      var currentZone = zoneSelect ? zoneSelect.value : 'STANDART';
      bookingForm.reset();
      if (zoneSelect) zoneSelect.value = currentZone;
      populateTariffs(currentZone);
      if (dateTimeInput) dateTimeInput.value = '';
      syncDateTimeLimits();
      if (consentPd) consentPd.checked = false;
      if (consentPromo) consentPromo.checked = false;
      clearErrors();
      tgPreview.hidden = true;
      bookingForm.hidden = false;
      if (nameInput) nameInput.focus();
    });
  }

  if (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (modal && !modal.hidden) {
        closeModal();
      } else if (mainNav && mainNav.classList.contains('is-open')) {
        closeMobileNav();
      }
    }
  });

  // --- Маска и строгая валидация мобильного телефона РФ ---
  function formatRuPhone(raw) {
    var digits = raw.replace(/\D/g, '');
    if (!digits) return '';

    if (digits[0] === '7' || digits[0] === '8') {
      digits = digits.slice(1);
    }
    if (digits.length > 0 && digits[0] !== '9') {
      digits = '9' + digits.slice(0, 9);
    }
    digits = digits.slice(0, 10);

    var result = '+7';
    if (digits.length > 0) {
      result += ' (' + digits.slice(0, 3);
    }
    if (digits.length >= 3) {
      result += ') ';
    }
    if (digits.length > 3) {
      result += digits.slice(3, 6);
    }
    if (digits.length > 6) {
      result += '-' + digits.slice(6, 8);
    }
    if (digits.length > 8) {
      result += '-' + digits.slice(8, 10);
    }
    return result;
  }

  function validateRuPhone(value) {
    var digits = value.replace(/\D/g, '');
    if (digits.length !== 11 || digits[0] !== '7' || digits[1] !== '9') {
      return 'Укажите мобильный номер РФ в формате +7 (9XX) XXX-XX-XX';
    }

    var national = digits.slice(1); // 10 цифр: 9XXXXXXXXX
    var tail7 = national.slice(3);   // 7 цифр: XXXXXXX
    var tail6 = national.slice(4);   // 6 цифр

    // Запрет повторяющихся цифр (999-99-99, 000-00-00, 111-11-11 и т.д.)
    if (/^(\d)\1{6}$/.test(tail7) || /^(\d)\1{9}$/.test(national)) {
      return 'Введите реальный номер без повторяющихся цифр';
    }

    // Запрет фейков с 6 одинаковыми цифрами подряд или блоками вида 000-00-00 / 999-99-99
    if (/^(\d)\1{5}$/.test(tail6)) {
      return 'Похоже на фиктивный номер — проверьте ввод';
    }

    // Запрет популярных тестовых последовательностей
    var fakeSequences = [
      '1234567', '2345678', '3456789', '0123456',
      '7654321', '8765432', '9876543', '6543210',
      '1234560', '0000001', '1112233', '1231231'
    ];
    if (fakeSequences.indexOf(tail7) !== -1) {
      return 'Укажите действующий мобильный номер РФ';
    }

    return '';
  }

  if (phoneInput) {
    phoneInput.addEventListener('focus', function () {
      if (!phoneInput.value.trim()) {
        phoneInput.value = '+7 (9';
      }
    });

    phoneInput.addEventListener('blur', function () {
      if (phoneInput.value === '+7 (9' || phoneInput.value === '+7') {
        phoneInput.value = '';
      }
    });

    phoneInput.addEventListener('input', function () {
      phoneInput.value = formatRuPhone(phoneInput.value);
      phoneInput.classList.remove('is-invalid');
      if (errorPhone) errorPhone.textContent = '';
    });
  }

  // --- Валидация и формирование превью для Telegram-бота ---
  function formatDateTimeDisplay(isoValue) {
    if (!isoValue || isoValue.indexOf('T') === -1) return isoValue || '—';
    var parts = isoValue.split('T');
    var dateParts = parts[0].split('-');
    if (dateParts.length !== 3) return isoValue;
    return dateParts[2] + '.' + dateParts[1] + '.' + dateParts[0] + ' в ' + parts[1];
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', function (event) {
      event.preventDefault();
      clearErrors();

      var isValid = true;

      var zoneVal = zoneSelect ? zoneSelect.value : '';
      var tariffVal = tariffSelect ? tariffSelect.value : '';
      var dateTimeVal = dateTimeInput ? dateTimeInput.value : '';
      var seatsVal = seatsInput ? Number(seatsInput.value) : 0;
      var nameVal = nameInput ? nameInput.value.trim() : '';
      var phoneVal = phoneInput ? phoneInput.value.trim() : '';
      var commentVal = commentInput ? commentInput.value.trim() : '';

      if (!zoneVal) {
        isValid = false;
        if (errorZone) errorZone.textContent = 'Выберите игровую зону';
        if (zoneSelect) zoneSelect.classList.add('is-invalid');
      }

      if (!tariffVal) {
        isValid = false;
        if (errorTariff) errorTariff.textContent = 'Выберите тариф';
        if (tariffSelect) tariffSelect.classList.add('is-invalid');
      }

      if (!dateTimeVal) {
        isValid = false;
        if (errorDateTime) errorDateTime.textContent = 'Укажите дату и время прихода';
        if (dateTimeInput) dateTimeInput.classList.add('is-invalid');
      } else {
        var chosenDate = new Date(dateTimeVal);
        var minAllowed = new Date(Date.now() - 5 * 60 * 1000);
        if (isNaN(chosenDate.getTime()) || chosenDate < minAllowed) {
          isValid = false;
          if (errorDateTime) errorDateTime.textContent = 'Выберите актуальное время визита';
          if (dateTimeInput) dateTimeInput.classList.add('is-invalid');
        }
      }

      if (!Number.isInteger(seatsVal) || seatsVal < 1 || seatsVal > 5) {
        isValid = false;
        if (errorSeats) errorSeats.textContent = 'Укажите от 1 до 5 мест';
        if (seatsInput) seatsInput.classList.add('is-invalid');
      }

      if (nameVal.length < 2) {
        isValid = false;
        if (errorName) errorName.textContent = 'Введите имя (минимум 2 символа)';
        if (nameInput) nameInput.classList.add('is-invalid');
      }

      var phoneErr = validateRuPhone(phoneVal);
      if (phoneErr) {
        isValid = false;
        if (errorPhone) errorPhone.textContent = phoneErr;
        if (phoneInput) phoneInput.classList.add('is-invalid');
      }

      if (!consentPd || !consentPd.checked) {
        isValid = false;
        if (errorConsent) errorConsent.textContent = 'Необходимо согласие на обработку персональных данных';
      }

      if (!isValid) return;

      var now = new Date();
      var timeStamp = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      var promoStatus = consentPromo && consentPromo.checked ? 'Да (подписан)' : 'Нет';

      var messageLines = [
        '🟢 НОВАЯ БРОНЬ · FRAME TIME (Чайковский)',
        'Время заявки: ' + timeStamp,
        '----------------------------------------',
        'Зона: ' + zoneVal,
        'Тариф: ' + tariffVal,
        'Визит: ' + formatDateTimeDisplay(dateTimeVal),
        'Мест: ' + seatsVal,
        'Гость: ' + nameVal,
        'Телефон: ' + phoneVal,
        'Комментарий: ' + (commentVal || '—'),
        '----------------------------------------',
        
      ];

      if (tgMessage) {
        tgMessage.textContent = messageLines.join('\n');
      }

      bookingForm.hidden = true;
      if (tgPreview) tgPreview.hidden = false;
    });
  }

  // --- Cookie-баннер (localStorage) ---
  var cookieBanner = document.getElementById('cookie-banner');
  var cookieAcceptBtn = document.getElementById('cookie-accept');
  var COOKIE_KEY = 'ft_cookie_consent_v1';

  function getCookieConsent() {
    try {
      return window.localStorage.getItem(COOKIE_KEY);
    } catch (err) {
      return null;
    }
  }

  function saveCookieConsent() {
    try {
      window.localStorage.setItem(COOKIE_KEY, 'accepted');
    } catch (err) {
      // Игнорируем ошибку в режиме ограниченного хранилища
    }
  }

  if (cookieBanner && !getCookieConsent()) {
    cookieBanner.hidden = false;
  }

  if (cookieAcceptBtn && cookieBanner) {
    cookieAcceptBtn.addEventListener('click', function () {
      saveCookieConsent();
      cookieBanner.hidden = true;
    });
  }
})();