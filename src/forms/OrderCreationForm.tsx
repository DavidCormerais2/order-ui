import { useNavigate } from 'react-router';
import type { Order } from '../types/order';
import { createOrder } from '../services/OrdersService';
import { OrderForm } from './OrderForm';

export function OrderCreationForm() {
  const navigate = useNavigate();

  function onSubmit(data: any) {
    const newOrder: Omit<Order, 'id'> = {
      customerName: data.name,
      totalAmount: parseFloat(data.totalAmount),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    createOrder(newOrder)
      .then(() => {
        navigate('/orders');
      })
      .catch((error) => {
        console.error('Erreur lors de la création de la commande :', error);
      });
  }

  return <OrderForm formType="create" onSubmit={onSubmit} />;
}
