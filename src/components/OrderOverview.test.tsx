import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteOrder, getOrderById } from '../services/OrdersService';
import { TestContextBuilder } from '../testContextBuilder';
import type { Order } from '../types/order';
import { Route, Routes } from 'react-router';
import { OrderOverview } from './OrderOverview';

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => mockNavigate,
}));

vi.mock('../services/OrdersService', () => ({
  deleteOrder: vi.fn(),
  getOrderById: vi.fn(),
}));

const order: Order = {
  id: 42,
  customerName: 'Ada Lovelace',
  status: 'CONFIRMED',
  totalAmount: 123.45,
  createdAt: '2025-01-10T12:00:00.000Z',
};

function renderOrderOverview() {
  return render(
    <TestContextBuilder initialEntries={['/orders/42']}>
      <Routes>
        <Route path="/orders/:id" element={<OrderOverview />} />
      </Routes>
    </TestContextBuilder>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('OrderOverview', () => {
  it('shows the order details and navigates to the list or edit form', async () => {
    vi.mocked(getOrderById).mockResolvedValue(order);
    renderOrderOverview();

    expect(await screen.findByRole('heading', { name: 'Ordre n°42' })).toBeTruthy();
    expect(screen.getByText('Ada Lovelace')).toBeTruthy();
    expect(screen.getByText('CONFIRMED')).toBeTruthy();
    expect(screen.getByText('€123.45')).toBeTruthy();
    expect(screen.getByText('1/10/2025')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Revenir à la liste des commandes' }));
    expect(mockNavigate).toHaveBeenCalledWith(-1);

    fireEvent.click(screen.getByRole('button', { name: 'Modifier la commande' }));
    expect(mockNavigate).toHaveBeenCalledWith('/orders/42/edit');
    expect(getOrderById).toHaveBeenCalledWith('42');
  });

  it('shows the missing-order message when loading the order fails', async () => {
    vi.mocked(getOrderById).mockRejectedValue(new Error('Order not found'));
    renderOrderOverview();

    expect(await screen.findByText("Pas d'ordres trouvé")).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('opens the delete confirmation and closes it without deleting', async () => {
    vi.mocked(getOrderById).mockResolvedValue(order);
    renderOrderOverview();
    await screen.findByRole('heading', { name: 'Ordre n°42' });

    fireEvent.click(screen.getByRole('button', { name: 'Supprimer la commande' }));
    expect(await screen.findByText('Êtes-vous sûr de vouloir supprimer cette commande ?')).toBeTruthy();

    fireEvent.click(screen.getByText('Close'));

    await waitFor(() => {
      expect(
        screen.queryByText('Êtes-vous sûr de vouloir supprimer cette commande ?'),
      ).toBeNull();
    });
    expect(deleteOrder).not.toHaveBeenCalled();
  });

  it('deletes the order after confirmation and returns to the list', async () => {
    vi.mocked(getOrderById).mockResolvedValue(order);
    vi.mocked(deleteOrder).mockResolvedValue(true);
    renderOrderOverview();
    await screen.findByRole('heading', { name: 'Ordre n°42' });

    fireEvent.click(screen.getByRole('button', { name: 'Supprimer la commande' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm' }));

    await waitFor(() => {
      expect(deleteOrder).toHaveBeenCalledWith(42);
      expect(mockNavigate).toHaveBeenCalledWith('/orders');
    });
  });
});
