import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Order } from '../types/order';
import {
  createOrder,
  deleteOrder,
  getOrderById,
  getOrders,
  updateOrder,
} from './OrdersService';

const API_URL = 'http://localhost:8080/api/orders';

const order: Order = {
  id: 42,
  customerName: 'Ada Lovelace',
  status: 'CONFIRMED',
  totalAmount: 123.45,
  createdAt: '2025-01-10T12:00:00.000Z',
};

const newOrder: Omit<Order, 'id'> = {
  customerName: 'Grace Hopper',
  status: 'PENDING',
  totalAmount: 67.89,
  createdAt: '2025-01-11T12:00:00.000Z',
};

const fetchMock = vi.fn();

function jsonResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(body),
  } satisfies Pick<Response, 'ok' | 'status' | 'json'>;
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('OrdersService', () => {
  it('fetches all orders and parses the response', async () => {
    fetchMock.mockResolvedValue(jsonResponse([order]));

    await expect(getOrders()).resolves.toEqual([order]);
    expect(fetchMock).toHaveBeenCalledWith(API_URL);
  });

  it('fetches an order by id and parses the response', async () => {
    fetchMock.mockResolvedValue(jsonResponse(order));

    await expect(getOrderById('42')).resolves.toEqual(order);
    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/42`);
  });

  it('creates an order with a JSON POST request', async () => {
    fetchMock.mockResolvedValue(jsonResponse(order));

    await expect(createOrder(newOrder)).resolves.toEqual(order);
    expect(fetchMock).toHaveBeenCalledWith(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
    });
  });

  it('deletes an order and returns whether the response is successful', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null));

    await expect(deleteOrder(42)).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/42`, {
      method: 'DELETE',
    });
  });

  it('updates an order with a JSON PUT request', async () => {
    const updatedOrder: Partial<Omit<Order, 'id'>> = {
      customerName: 'Grace Hopper',
      totalAmount: 67.89,
    };
    fetchMock.mockResolvedValue(jsonResponse(order));

    await expect(updateOrder(42, updatedOrder)).resolves.toEqual(order);
    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/42`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedOrder),
    });
  });

  it('throws an HTTP error when fetching all orders fails', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, false, 503));

    await expect(getOrders()).rejects.toThrow('Erreur HTTP : 503');
  });

  it('throws an HTTP error when fetching an order fails', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, false, 404));

    await expect(getOrderById('42')).rejects.toThrow('Erreur HTTP : 404');
  });

  it('throws an HTTP error when creating an order fails', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, false, 400));

    await expect(createOrder(newOrder)).rejects.toThrow('Erreur HTTP : 400');
  });

  it('throws an HTTP error when deleting an order fails', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, false, 500));

    await expect(deleteOrder(42)).rejects.toThrow('Erreur HTTP : 500');
  });

  it('throws an HTTP error when updating an order fails', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, false, 409));

    await expect(updateOrder(42, newOrder)).rejects.toThrow('Erreur HTTP : 409');
  });
});
