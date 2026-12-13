import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EventsPage from '../pages/EventsPage';
import { createEvent, deleteEvent, listEvents, listRegistrations, updateEvent } from '../api/events';

jest.mock('../api/events', () => ({
  createEvent: jest.fn(), deleteEvent: jest.fn(), listEvents: jest.fn(), listRegistrations: jest.fn(), updateEvent: jest.fn(),
}));

const sampleEvents = [
  { id: 'evt-a', title: 'Diseño de productos digitales', description: 'Taller para crear ideas útiles.', category: 'Taller', date: '2026-12-18', time: '10:00', location: 'Laboratorio B', capacity: 30, accent: 'peach' },
  { id: 'evt-b', title: 'Ciencia abierta', description: 'Seminario de investigación.', category: 'Seminario', date: '2026-12-20', time: '09:00', location: 'Sala C', capacity: 40, accent: 'mint' },
];

function renderPage() {
  return render(<MemoryRouter initialEntries={['/eventos']}><Routes><Route path="/eventos" element={<EventsPage />} /></Routes></MemoryRouter>);
}

describe('agenda de eventos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listEvents.mockResolvedValue(sampleEvents);
    listRegistrations.mockResolvedValue([{ id: 'reg-a', eventId: 'evt-a', participantId: 'p-1' }]);
  });

  test('carga los eventos y filtra la lista por texto', async () => {
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Diseño de productos digitales' })).toBeInTheDocument();
    expect(screen.getByText('1 / 30')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('textbox', { name: 'Buscar eventos' }), 'ciencia');
    expect(screen.getByRole('heading', { name: 'Ciencia abierta' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Diseño de productos digitales' })).not.toBeInTheDocument();
  });

  test('crea un evento desde el formulario y refresca la agenda', async () => {
    createEvent.mockResolvedValue({ id: 'evt-c' });
    renderPage();
    await screen.findByRole('heading', { name: 'Ciencia abierta' });
    await userEvent.click(screen.getAllByRole('button', { name: 'Crear evento' })[0]);
    await userEvent.type(screen.getByLabelText('Nombre del evento'), 'Encuentro de prototipos');
    await userEvent.type(screen.getByLabelText('Descripción'), 'Proyectos en curso.');
    await userEvent.selectOptions(screen.getByLabelText('Tipo de evento'), 'Taller');
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2026-12-23' } });
    await userEvent.type(screen.getByLabelText('Lugar'), 'Aula 1');
    await userEvent.click(screen.getByRole('button', { name: /guardar evento/i }));
    await waitFor(() => expect(createEvent).toHaveBeenCalledWith(expect.objectContaining({ title: 'Encuentro de prototipos', capacity: 30 })));
    expect(await screen.findByRole('status')).toHaveTextContent('El evento se creó.');
  });
});
