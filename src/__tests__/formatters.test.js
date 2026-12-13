import { formatEventDate, getCategoryTone, getEventDateParts, isUpcoming } from '../utils/formatters';

describe('utilidades de eventos', () => {
  test('formatea una fecha local y entrega sus partes para la tarjeta', () => {
    expect(formatEventDate('2026-12-18')).toMatch(/18/);
    expect(getEventDateParts('2026-12-18').day).toBe('18');
    expect(getEventDateParts('2026-12-18').month.length).toBeGreaterThan(1);
  });

  test('asigna una tonalidad según el tipo de actividad', () => {
    expect(getCategoryTone('Taller')).toBe('peach');
    expect(getCategoryTone('Conferencia')).toBe('lavender');
    expect(getCategoryTone('Seminario')).toBe('mint');
  });

  test('identifica eventos futuros', () => {
    expect(isUpcoming({ date: '2026-12-18', time: '10:00' }, new Date('2026-12-11T12:00:00'))).toBe(true);
    expect(isUpcoming({ date: '2026-12-01', time: '10:00' }, new Date('2026-12-11T12:00:00'))).toBe(false);
  });
});
