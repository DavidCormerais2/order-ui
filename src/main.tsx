import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { createBrowserRouter } from 'react-router';
import { OrdersTable } from './components/OrdersTable.tsx';
import { RouterProvider } from 'react-router/dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { IntlProvider } from 'react-intl';
import fr from './i18n/messages/fr.ts';
import en from './i18n/messages/en.ts';
import './index.css';
import { OrderOverview } from './components/OrderOverview.tsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import { OrderCreationForm } from './forms/OrderCreationForm.tsx';
import { OrderUpdateForm } from './forms/OrderUpdateForm.tsx';
const router = createBrowserRouter([
  { index: true, element: <App /> },
  {
    path: 'orders',
    element: <OrdersTable />,
  },
  { path: 'orders/:id', element: <OrderOverview /> },
  { path: '*', element: <div>Page not found</div> },
  { path: '/orders/new', element: <OrderCreationForm /> },
  { path: '/orders/:id/edit', element: <OrderUpdateForm /> },
]);
const messages = {
  fr,
  en,
};

const queryClient = new QueryClient();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IntlProvider locale={'fr'} messages={messages['fr']}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </IntlProvider>
  </StrictMode>,
);
