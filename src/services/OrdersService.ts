import type { Order } from '../types/order';

const API_URL = 'http://localhost:8080/api/orders';

export async function getOrders(): Promise<Order[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Erreur HTTP : ${response.status}`);
  }

  return response.json() as Promise<Order[]>;
}

export async function getOrderById(id?: string): Promise<Order> {
  const response = await fetch(`${API_URL}/${id}`);

  if (!response.ok) {
    throw new Error(`Erreur HTTP : ${response.status}`);
  }

  return response.json() as Promise<Order>;
}

export async function createOrder(order: Omit<Order, 'id'>): Promise<Order> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(order),
  });
  if (!response.ok) {
    throw new Error(`Erreur HTTP : ${response.status}`);
  }
  return response.json() as Promise<Order>;
}

export async function deleteOrder(id?: number): Promise<boolean> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error(`Erreur HTTP : ${response.status}`);
  }
  return response.ok;
}

export async function updateOrder(id?: number, order?: Partial<Omit<Order, 'id'>>): Promise<Order> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(order),
  });
  if (!response.ok) {
    throw new Error(`Erreur HTTP : ${response.status}`);
  }
  return response.json() as Promise<Order>;
}

export async function searchOrders(form: Record<string, any>): Promise<Order[]> {
  const filteredForm: Record<string, any> = Object.entries(form).filter(
    ([_, value]: [string, string]) => value,
  );
  const queryParams = new URLSearchParams(filteredForm);
  const response = await fetch(`${API_URL}?${queryParams.toString()}`);
  if (!response.ok) {
    throw new Error(`Erreur HTTP : ${response.status}`);
  }
  return response.json() as Promise<Order[]>;
}
