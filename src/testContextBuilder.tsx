import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type PropsWithChildren } from 'react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter, type MemoryRouterProps } from 'react-router';
import en from './i18n/messages/en';

interface TestContextBuilderProps extends PropsWithChildren {
  initialEntries?: MemoryRouterProps['initialEntries'];
  locale?: string;
  messages?: Record<string, string>;
  queryClient?: QueryClient;
}

export function TestContextBuilder({
  children,
  initialEntries,
  locale = 'en',
  messages = en,
  queryClient: providedQueryClient,
}: TestContextBuilderProps) {
  const [defaultQueryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
          },
        },
      }),
  );
  const queryClient = providedQueryClient ?? defaultQueryClient;

  return (
    <IntlProvider locale={locale} messages={messages}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
      </QueryClientProvider>
    </IntlProvider>
  );
}