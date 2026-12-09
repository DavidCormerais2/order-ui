import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Order } from '../types/order';
import { TestContextBuilder } from '../testContextBuilder';
import { OrdersTable } from './OrdersTable';

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));

vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  useQuery: vi.fn(),
}));
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => mockNavigate,
}));

const orders: Order[] = [
  {
    id: 101,
    customerName: 'Ada Lovelace',
    status: 'PENDING',
    totalAmount: 123.45,
    createdAt: '2025-01-10T12:00:00.000Z',
  },
  {
    id: 102,
    customerName: 'Grace Hopper',
    status: 'CONFIRMED',
    totalAmount: 67.89,
    createdAt: '2025-01-11T12:00:00.000Z',
  },
];

function renderOrdersTable() {
  return render(
    <TestContextBuilder
      messages={{ PENDING: 'Pending', CONFIRMED: 'Confirmed', CANCELLED: 'Cancelled' }}
    >
      <OrdersTable />
    </TestContextBuilder>,
  );
}

function setQueryResult(result: { data?: Order[]; isError: boolean }) {
  vi.mocked(useQuery).mockReturnValue(result as ReturnType<typeof useQuery>);
}

describe('OrdersTable', () => {
  beforeEach(() => {
    setQueryResult({ data: orders, isError: false });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders the order total, status counts, and order rows', () => {
    renderOrdersTable();

    expect(screen.getByRole('heading', { name: 'Résumé des commandes' })).toBeTruthy();
    expect(screen.getByText('2 commandes')).toBeTruthy();
    expect(screen.getByText('1 Pending')).toBeTruthy();
    expect(screen.getByText('1 Confirmed')).toBeTruthy();
    expect(screen.getByText('0 Cancelled')).toBeTruthy();
    expect(screen.getByText('Ada Lovelace')).toBeTruthy();
    expect(screen.getByText('Grace Hopper')).toBeTruthy();
    expect(screen.getByText('#101')).toBeTruthy();
    expect(screen.getByText('#102')).toBeTruthy();
  });

  it('navigates to the selected order when its row is clicked', () => {
    renderOrdersTable();

    fireEvent.click(screen.getByTitle('Voir les détails de la commande n°101'));

    expect(mockNavigate).toHaveBeenCalledWith('101');
  });

  it('shows the no-orders message when the query fails', () => {
    setQueryResult({ isError: true });

    renderOrdersTable();

    expect(screen.getByText('Pas de commandes')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });
});
