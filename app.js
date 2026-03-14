const OPEN_HOUR  = 23;
const CLOSE_HOUR = 8;

const OPEN_LABELS = {
  ja: "テレホタイム実施中！",
  ko: "텔레호 타임 진행 중!",
  zh: "通话时间进行中！",
  en: "Telehoudai is Open!",
  de: "Telehoudai ist offen!",
  fr: "Telehoudai est ouvert !",
  es: "¡Telehoudai está abierto!",
  pt: "Telehoudai está aberto!",
  ru: "Телехо время активно!",
};

const COUNTDOWN_LABELS = {
  ja: "テレホタイムまであと",
  ko: "텔레호 타임까지",
  zh: "距离通话时间还有",
  en: "Time until Telehoudai:",
  de: "Zeit bis Telehoudai:",
  fr: "Temps avant Telehoudai :",
  es: "Tiempo hasta Telehoudai:",
  pt: "Tempo até Telehoudai:",
  ru: "До начала Телехо:",
};

const UNIT_LABELS = {
  ja: { hours: "時間", minutes: "分",    seconds: "秒"  },
  ko: { hours: "시간", minutes: "분",    seconds: "초"  },
  zh: { hours: "小时", minutes: "分钟",  seconds: "秒"  },
  de: { hours: "Std",  minutes: "Min",   seconds: "Sek" },
  fr: { hours: "h",    minutes: "min",   seconds: "s"   },
  es: { hours: "h",    minutes: "min",   seconds: "s"   },
  pt: { hours: "h",    minutes: "min",   seconds: "s"   },
  ru: { hours: "ч",    minutes: "мин",   seconds: "с"   },
  en: { hours: "h",    minutes: "m",     seconds: "s"   },
};

function pad(n) {
  return String(n).padStart(2, "0");
}

function getLang(locale) {
  return locale.split("-")[0].toLowerCase();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g,  "&amp;")
    .replace(/</g,  "&lt;")
    .replace(/>/g,  "&gt;")
    .replace(/"/g,  "&quot;");
}

function getLocale() {
  return navigator.language;
}

function getTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function computeTelehoStatus() {
  const now     = new Date();
  const jstDate = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const jstHour   = jstDate.getUTCHours();
  const jstMinute = jstDate.getUTCMinutes();
  const jstSecond = jstDate.getUTCSeconds();

  if (jstHour >= OPEN_HOUR || jstHour < CLOSE_HOUR) {
    return { status: "open", timeRemaining: null };
  }

  const secondsUntilOpen =
    (OPEN_HOUR - jstHour) * 3600
    - jstMinute * 60
    - jstSecond;

  return {
    status: "countdown",
    timeRemaining: {
      hours:   Math.floor(secondsUntilOpen / 3600),
      minutes: Math.floor((secondsUntilOpen % 3600) / 60),
      seconds: secondsUntilOpen % 60,
    },
  };
}

function formatTimeRemaining(tr, locale) {
  const lang  = getLang(locale);
  const units = UNIT_LABELS[lang] ?? UNIT_LABELS.en;
  return `${tr.hours}${units.hours} ${pad(tr.minutes)}${units.minutes} ${pad(tr.seconds)}${units.seconds}`;
}

const timeDisplay = document.getElementById("time-display");

function render() {
  const locale   = getLocale();
  const timezone = getTimezone();
  const lang     = getLang(locale);

  const { status, timeRemaining } = computeTelehoStatus();

  if (status === "open") {
    const label = OPEN_LABELS[lang] ?? OPEN_LABELS.en;
    timeDisplay.innerHTML = `
      <div class="win95-panel open-panel">
        <div class="open-label">${label}</div>
        <div class="timezone-label">${escapeHtml(timezone)}</div>
      </div>
    `;
  } else {
    const header    = COUNTDOWN_LABELS[lang] ?? COUNTDOWN_LABELS.en;
    const formatted = timeRemaining
      ? formatTimeRemaining(timeRemaining, locale)
      : "--:--:--";

    timeDisplay.innerHTML = `
      <div class="win95-panel countdown-panel">
        <div class="countdown-header">${header}</div>
        <div class="win95-display countdown-display">${formatted}</div>
        <div class="timezone-label">${escapeHtml(timezone)}</div>
      </div>
    `;
  }
}

render();
setInterval(render, 1000);
