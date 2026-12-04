// Schedule calendar. The calendar ID can be changed in the Google Sheet (key: calendar_id).
const DEFAULT_CALENDAR_ID = '2f44636265e780f9fbdb2090ecfddbbf59966596b7cd7b0e3a15a4cfd75b072a@group.calendar.google.com';
const calendarFrame = document.querySelector('#calendar-frame');
const modeButtons = document.querySelectorAll('[data-mode]');
let calendarId = DEFAULT_CALENDAR_ID;
let calendarMode = 'AGENDA';

function calendarUrl() {
  return 'https://calendar.google.com/calendar/embed?height=600&wkst=1&ctz=America%2FDenver' +
    '&showPrint=0&showTitle=0&showTz=0&showCalendars=0&showTabs=0' +
    '&src=' + encodeURIComponent(calendarId) +
    '&color=%234285f4&mode=' + calendarMode;
}

function setCalendarMode(mode) {
  calendarMode = mode;
  calendarFrame.src = calendarUrl();
  modeButtons.forEach((b) => {
    const active = b.dataset.mode === mode;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}

if (calendarFrame) {
  modeButtons.forEach((b) => b.addEventListener('click', () => setCalendarMode(b.dataset.mode)));
  setCalendarMode('AGENDA');

  // Switch calendars if the sheet specifies a different one
  window.siteContent?.then((data) => {
    const id = (data.calendar_id || '').trim();
    if (id && id !== calendarId) {
      calendarId = id;
      setCalendarMode(calendarMode);
    }
  });
}
