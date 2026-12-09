import { Button, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import type { Order } from '../types/order';
interface OrderFormProps {
  order?: Order;
  onSubmit: (data: any) => void;
  formType: 'create' | 'update';
}
export function OrderForm({ order, onSubmit, formType }: OrderFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    values: {
      name: order?.customerName,
      totalAmount: order?.totalAmount,
      status: order?.status,
      createdAt: order?.createdAt,
    },
  });
  const navigate = useNavigate();
  return (
    <div>
      <Button variant="secondary" className="mb-3" onClick={() => navigate('/orders')}>
        Retour à la liste des commandes
      </Button>
      <Form onSubmit={handleSubmit(onSubmit)}>
        <Form.Group className="mb-3" controlId="name">
          <Form.Label>Nom du client</Form.Label>
          <Form.Control
            {...register('name', {
              required: 'Name is required',
              value: order?.customerName,
            })}
          />
        </Form.Group>
        {errors.name && <p className="text-danger">{errors.name.message?.toString()}</p>}
        <Form.Group className="mb-3" controlId="totalAmount">
          <Form.Label>Montant total</Form.Label>
          <Form.Control
            type="number"
            step="0.01"
            {...register('totalAmount', {
              required: 'Total amount is required',
              min: { value: 0, message: 'Amount must be a positive number' },
              value: order?.totalAmount,
            })}
          />
        </Form.Group>
        {errors.totalAmount && (
          <p className="text-danger">{errors.totalAmount.message?.toString()}</p>
        )}
        <Button variant="primary" type="submit">
          {formType === 'create' ? 'Créer la commande' : 'Mettre à jour la commande'}
        </Button>
      </Form>
    </div>
  );
}
