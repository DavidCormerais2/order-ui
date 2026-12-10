import { Button, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
interface OrderSearchFormProps {
  onSearch: (data: any) => void;
}
export function OrderSearchForm({ onSearch }: OrderSearchFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  return (
    <Form
      onSubmit={handleSubmit((data) => onSearch(data))}
      className="mb-3 d-flex flex-column flex-md-row gap-2"
    >
      <Form.Select {...register('status')} defaultValue="">
        <option value="">Tous les statuts</option>
        <option value="PENDING">En attente</option>
        <option value="CONFIRMED">Terminée</option>
        <option value="CANCELLED">Annulée</option>
      </Form.Select>
      <Form.Control {...register('startDate')} type="date" />
      <Form.Control
        {...register('minAmount', { min: 0 })}
        type="number"
        placeholder="Montant minimum"
      />
      {errors.minAmount && <p className="text-danger">{errors.minAmount.message?.toString()}</p>}
      <Form.Control
        {...register('maxAmount', { min: 0 })}
        type="number"
        placeholder="Montant maximum"
      />
      {errors.maxAmount && <p className="text-danger">{errors.maxAmount.message?.toString()}</p>}
      <Form.Control {...register('customerName')} type="search" placeholder="Nom du client..." />
      <div className="mt-2 d-flex justify-content-start">
        <Button type="submit">Rechercher</Button>
        <Button
          type="button"
          className="ms-2"
          variant="secondary"
          onClick={() => {
            reset();
            onSearch({});
          }}
        >
          Réinitialiser
        </Button>
      </div>
    </Form>
  );
}
