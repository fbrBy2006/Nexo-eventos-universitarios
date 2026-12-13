import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EventDetailPage from '../pages/EventDetailPage';
import { createParticipant, createRegistration, getEvent, listParticipants, listRegistrations } from '../api/events';

jest.mock('../api/events', () => ({
  createParticipant: jest.fn(), createRegistration: jest.fn(), getEvent: jest.fn(), listParticipants: jest.fn(), listRegistrations: jest.fn(),
}));

describe('inscripción al evento', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getEvent.mockResolvedValue({ id: 'evt-1', title: 'Taller de prototipos', description: 'Una sesión de práctica.', category: 'Taller', date: '2026-12-20', time: '10:00', location: 'Aula 4', capacity: 20, organizer: 'Diseño', accent: 'peach' });
    listRegistrations.mockResolvedValue([]);
    listParticipants.mockResolvedValue([]);
    createParticipant.mockResolvedValue({ id: 'par-1' });
    createRegistration.mockResolvedValue({ id: 'reg-1' });
  });

  test('registra a una persona y confirma la inscripción', async () => {
    render(<MemoryRouter initialEntries={['/eventos/evt-1']}><Routes><Route path="/eventos/:id" element={<EventDetailPage />} /></Routes></MemoryRouter>);
    await screen.findByRole('heading', { name: 'Guarda tu lugar.' });
    await userEvent.type(screen.getByLabelText('Nombre'), 'Eva');
    await userEvent.type(screen.getByLabelText('Apellido'), 'Paredes');
    await userEvent.type(screen.getByLabelText('Correo universitario'), 'eva@universidad.edu');
    await userEvent.type(screen.getByLabelText('Facultad o escuela'), 'Diseño');
    await userEvent.click(screen.getByRole('button', { name: /inscribirme/i }));
    expect(await screen.findByRole('status')).toHaveTextContent('Tu inscripción quedó registrada');
    expect(createParticipant).toHaveBeenCalledWith(expect.objectContaining({ firstName: 'Eva', email: 'eva@universidad.edu' }));
    expect(createRegistration).toHaveBeenCalledWith({ eventId: 'evt-1', participantId: 'par-1' });
  });
});
