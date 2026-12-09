import { useQuery } from '@tanstack/react-query';
import { deleteOrder, getOrderById } from '../services/OrdersService';
import { FormattedDate, FormattedNumber } from 'react-intl';
import { useNavigate, useParams } from 'react-router';
import { Button, Table } from 'react-bootstrap';
import { ModalTemplate } from '../modals/ModalTemplate';
import { useState } from 'react';

export function OrderOverview() {
  const params = useParams();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const { data: order } = useQuery({
    queryKey: [params.id],
    queryFn: () => getOrderById(params.id),
  });

  return (
    <>
      <div>
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Revenir à la liste des commandes
        </Button>
        {order ? (
          <>
            <h1>Ordre n°{order.id}</h1>
            <Table striped bordered hover variant="dark">
              <thead>
                <tr>
                  <th>Identifiant</th>
                  <th>Client</th>
                  <th>Statut</th>
                  <th>Montant</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.customerName}</td>
                  <td>{order.status}</td>
                  <td>
                    <FormattedNumber value={order.totalAmount} style="currency" currency="EUR" />
                  </td>
                  <td>
                    <FormattedDate value={new Date(order.createdAt)} />
                  </td>
                </tr>
              </tbody>
            </Table>
          </>
        ) : (
          <>Pas d'ordres trouvé</>
        )}
        <div className="d-flex gap-2">
          <Button
            variant="primary"
            className="mt-3"
            onClick={() => navigate(`/orders/${order?.id}/edit`)}
          >
            Modifier la commande
          </Button>
          <Button variant="danger" className="mt-3" onClick={() => setShowDeleteModal(true)}>
            Supprimer la commande
          </Button>
        </div>
      </div>
      <ModalTemplate
        title="Supprimer la commande"
        show={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={async () => {
          deleteOrder(order?.id)
            .catch((error) => {
              console.error('Erreur lors de la suppression de la commande :', error);
            })
            .finally(() => {
              setShowDeleteModal(false);
              navigate('/orders');
            });
        }}
      >
        <p>Êtes-vous sûr de vouloir supprimer cette commande ?</p>
      </ModalTemplate>
    </>
  );
}
