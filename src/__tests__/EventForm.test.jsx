import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventForm from '../components/EventForm';

describe('formulario de eventos', () => {
  test('muestra validación si faltan campos obligatorios', async () => {
    const onSubmit = jest.fn();
    render(<EventForm onSubmit={onSubmit} onClose={jest.fn()} />);
    fireEvent.submit(screen.getByRole('button', { name: /guardar evento/i }).closest('form'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Completa todos los campos obligatorios');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('envía un evento válido y normaliza el aforo a número', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(<EventForm onSubmit={onSubmit} onClose={jest.fn()} />);
    await userEvent.type(screen.getByLabelText('Nombre del evento'), 'Feria de ideas');
    await userEvent.type(screen.getByLabelText('Descripción'), 'Una jornada para compartir proyectos.');
    await userEvent.selectOptions(screen.getByLabelText('Tipo de evento'), 'Seminario');
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2026-12-20' } });
    await userEvent.type(screen.getByLabelText('Lugar'), 'Auditorio');
    await userEvent.click(screen.getByRole('button', { name: /guardar evento/i }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Feria de ideas', category: 'Seminario', capacity: 30 }));
  });
});
