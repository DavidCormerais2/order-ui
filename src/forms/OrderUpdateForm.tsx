import { useNavigate, useParams } from 'react-router';
import { getOrderById, updateOrder } from '../services/OrdersService';
import type { Order } from '../types/order';
import { OrderForm } from './OrderForm';
import { useQuery } from '@tanstack/react-query';

export function OrderUpdateForm() {
  const navigate = useNavigate();
  const params = useParams();
  const { data: order, isLoading } = useQuery({
    queryKey: [params.id],
    queryFn: () => getOrderById(params.id),
  });
  function onSubmit(data: any) {
    const updatedOrder: Omit<Order, 'id'> = {
      status: data.status,
      createdAt: data.createdAt,
      customerName: data.name,
      totalAmount: parseFloat(data.totalAmount),
    };
    updateOrder(order?.id, updatedOrder)
      .then(() => {
        navigate('/orders');
      })
      .catch((error) => {
        console.error('Erreur lors de la mise à jour de la commande :', error);
      });
  }

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return <OrderForm formType="update" onSubmit={onSubmit} order={order} />;
}
