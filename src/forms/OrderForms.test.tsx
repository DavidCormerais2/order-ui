import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestContextBuilder } from '../testContextBuilder';
import type { Order } from '../types/order';
import { createOrder, getOrderById, updateOrder } from '../services/OrdersService';
import { OrderCreationForm } from './OrderCreationForm';
import { OrderForm } from './OrderForm';
import { OrderUpdateForm } from './OrderUpdateForm';
import { Route, Routes } from 'react-router';

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => mockNavigate,
}));

vi.mock('../services/OrdersService', () => ({
  createOrder: vi.fn(),
  getOrderById: vi.fn(),
  updateOrder: vi.fn(),
}));

const order: Order = {
  id: 42,
  customerName: 'Ada Lovelace',
  status: 'CONFIRMED',
  totalAmount: 123.45,
  createdAt: '2025-01-10T12:00:00.000Z',
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('OrderForm', () => {
  it('displays validation messages for required fields', async () => {
    const onSubmit = vi.fn();
    render(
      <TestContextBuilder>
        <OrderForm formType="create" onSubmit={onSubmit} />
      </TestContextBuilder>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Créer la commande' }));

    expect(await screen.findByText('Name is required')).toBeTruthy();
    expect(screen.getByText('Total amount is required')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects a negative amount and navigates back to the orders list', async () => {
    const onSubmit = vi.fn();
    render(
      <TestContextBuilder>
        <OrderForm formType="create" onSubmit={onSubmit} />
      </TestContextBuilder>,
    );

    fireEvent.change(screen.getByLabelText('Nom du client'), {
      target: { value: 'Ada Lovelace' },
    });
    fireEvent.change(screen.getByLabelText('Montant total'), {
      target: { value: '-1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Créer la commande' }));

    expect(await screen.findByText('Amount must be a positive number')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Retour à la liste des commandes' }));
    expect(mockNavigate).toHaveBeenCalledWith('/orders');
  });
});

describe('OrderCreationForm', () => {
  it('creates an order with the submitted details and navigates to the list', async () => {
    vi.mocked(createOrder).mockResolvedValue(order);
    render(
      <TestContextBuilder>
        <OrderCreationForm />
      </TestContextBuilder>,
    );

    fireEvent.change(screen.getByLabelText('Nom du client'), {
      target: { value: 'Grace Hopper' },
    });
    fireEvent.change(screen.getByLabelText('Montant total'), {
      target: { value: '67.89' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Créer la commande' }));

    await waitFor(() => {
      expect(createOrder).toHaveBeenCalledWith({
        customerName: 'Grace Hopper',
        totalAmount: 67.89,
        status: 'PENDING',
        createdAt: expect.any(String),
      });
      expect(mockNavigate).toHaveBeenCalledWith('/orders');
    });
  });
});

describe('OrderUpdateForm', () => {
  it('loads the selected order, updates it, and navigates to the list', async () => {
    vi.mocked(getOrderById).mockResolvedValue(order);
    vi.mocked(updateOrder).mockResolvedValue(order);

    render(
      <TestContextBuilder initialEntries={['/orders/42/edit']}>
        <Routes>
          <Route path="/orders/:id/edit" element={<OrderUpdateForm />} />
        </Routes>
      </TestContextBuilder>,
    );

    expect(await screen.findByDisplayValue('Ada Lovelace')).toBeTruthy();
    expect(screen.getByDisplayValue('123.45')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Nom du client'), {
      target: { value: 'Grace Hopper' },
    });
    fireEvent.change(screen.getByLabelText('Montant total'), {
      target: { value: '67.89' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Mettre à jour la commande' }));

    await waitFor(() => {
      expect(getOrderById).toHaveBeenCalledWith('42');
      expect(updateOrder).toHaveBeenCalledWith(42, {
        customerName: 'Grace Hopper',
        totalAmount: 67.89,
        status: 'CONFIRMED',
        createdAt: '2025-01-10T12:00:00.000Z',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/orders');
    });
  });
});
