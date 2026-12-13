const dateOptions = { day: '2-digit', month: 'short' };

export function formatEventDate(value, options = dateOptions) {
  if (!value) return 'Fecha por confirmar';
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return 'Fecha por confirmar';
  return new Intl.DateTimeFormat('es-PE', options).format(date);
}

export function formatLongDate(value) {
  return formatEventDate(value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function getEventDateParts(value) {
  if (!value) return { day: '--', month: '---' };
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return { day: '--', month: '---' };
  return {
    day: new Intl.DateTimeFormat('es-PE', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('es-PE', { month: 'short' }).format(date).replace('.', ''),
  };
}

export function getCategoryTone(category = '') {
  const key = category.toLowerCase();
  if (key.includes('taller')) return 'peach';
  if (key.includes('conferencia')) return 'lavender';
  if (key.includes('seminario')) return 'mint';
  return 'blue';
}

export function isUpcoming(event, now = new Date()) {
  return new Date(`${event.date}T${event.time || '23:59'}:00`).getTime() >= now.getTime();
}
