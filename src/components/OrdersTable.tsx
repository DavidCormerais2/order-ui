import { searchOrders } from '../services/OrdersService';
import { useQuery } from '@tanstack/react-query';
import type { OrderStatus } from '../types/order';
import { FormattedDate, FormattedMessage, FormattedNumber } from 'react-intl';
import { useNavigate } from 'react-router';
import { Button, Card, CardGroup, Table } from 'react-bootstrap';
import { OrderSearchForm } from '../forms/OrderSearchForm';
import { useState } from 'react';

export function OrdersTable() {
  const [searchForm, setSearchForm] = useState({});
  const orders = useQuery({
    queryKey: [`orders${JSON.stringify(searchForm)}`],
    queryFn: () => searchOrders(searchForm),
  });
  const orderStatuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'CANCELLED'];
  const cardColors = ['warning', 'success', 'danger'];

  const navigate = useNavigate();
  return (
    <>
      <h1>Résumé des commandes</h1>
      {orders.isError ? (
        <>Pas de commandes</>
      ) : (
        <>
          <OrderSearchForm onSearch={setSearchForm} />
          <CardGroup className="mt-4">
            <Card bg="primary" style={{ width: '25rem' }}>
              <Card.Body>
                <Card.Text>{orders.data?.length} commandes</Card.Text>
              </Card.Body>
            </Card>

            {orderStatuses.map((status, index) => {
              return (
                <Card key={status + index} bg={cardColors[index]} style={{ width: '25rem' }}>
                  <Card.Body>
                    <Card.Text>
                      {' '}
                      {orders.data?.filter((order) => order.status === status).length}{' '}
                      <FormattedMessage id={status} />
                    </Card.Text>
                  </Card.Body>
                </Card>
              );
            })}
          </CardGroup>
          <h2 className="mt-4 mb-4">Liste des commandes</h2>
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
              {orders.data?.map((order) => (
                <tr
                  style={{ cursor: 'pointer' }}
                  title={`Voir les détails de la commande n°${order.id}`}
                  onClick={() => navigate(order.id.toString())}
                  key={order.id}
                >
                  <td>#{order.id}</td>
                  <td>{order.customerName}</td>
                  <td>
                    <FormattedMessage id={order.status} />
                  </td>
                  <td>
                    <FormattedNumber value={order.totalAmount} style="currency" currency="EUR" />
                  </td>
                  <td>
                    <FormattedDate value={new Date(order.createdAt)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </>
      )}
      <Button variant="primary" onClick={() => navigate('/orders/new')}>
        Créer une nouvelle commande
      </Button>
    </>
  );
}
