import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OrderSearchForm } from './OrderSearchForm';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('OrderSearchForm', () => {
  it('renders the search fields and defaults to all statuses', () => {
    render(<OrderSearchForm onSearch={vi.fn()} />);

    expect(screen.getByRole('combobox')).toHaveProperty('value', '');
    expect(screen.getByPlaceholderText('Montant minimum')).toBeTruthy();
    expect(screen.getByPlaceholderText('Montant maximum')).toBeTruthy();
    expect(screen.getByPlaceholderText('Nom du client...')).toBeTruthy();
  });

  it('submits all entered search criteria', async () => {
    const onSearch = vi.fn();
    const { container } = render(<OrderSearchForm onSearch={onSearch} />);

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'CONFIRMED' },
    });
    fireEvent.change(container.querySelector('input[type="date"]') as HTMLInputElement, {
      target: { value: '2025-01-10' },
    });
    fireEvent.change(screen.getByPlaceholderText('Montant minimum'), {
      target: { value: '10' },
    });
    fireEvent.change(screen.getByPlaceholderText('Montant maximum'), {
      target: { value: '100' },
    });
    fireEvent.change(screen.getByPlaceholderText('Nom du client...'), {
      target: { value: 'Ada Lovelace' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Rechercher' }));

    await waitFor(() => {
      expect(onSearch).toHaveBeenCalledWith({
        status: 'CONFIRMED',
        startDate: '2025-01-10',
        minAmount: '10',
        maxAmount: '100',
        customerName: 'Ada Lovelace',
      });
    });
  });

  it('rejects negative minimum and maximum amounts', async () => {
    const onSearch = vi.fn();
    const { container } = render(<OrderSearchForm onSearch={onSearch} />);

    fireEvent.change(screen.getByPlaceholderText('Montant minimum'), {
      target: { value: '-1' },
    });
    fireEvent.change(screen.getByPlaceholderText('Montant maximum'), {
      target: { value: '-2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Rechercher' }));

    await waitFor(() => {
      expect(onSearch).not.toHaveBeenCalled();
      expect(container.querySelectorAll('p.text-danger')).toHaveLength(2);
    });
  });

  it('clears all fields and notifies that the search was reset', () => {
    const onSearch = vi.fn();
    const { container } = render(<OrderSearchForm onSearch={onSearch} />);

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'CANCELLED' },
    });
    fireEvent.change(container.querySelector('input[type="date"]') as HTMLInputElement, {
      target: { value: '2025-02-20' },
    });
    fireEvent.change(screen.getByPlaceholderText('Montant minimum'), {
      target: { value: '25' },
    });
    fireEvent.change(screen.getByPlaceholderText('Montant maximum'), {
      target: { value: '75' },
    });
    fireEvent.change(screen.getByPlaceholderText('Nom du client...'), {
      target: { value: 'Grace Hopper' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser' }));

    expect(onSearch).toHaveBeenCalledWith({});
    expect(screen.getByRole('combobox')).toHaveProperty('value', '');
    expect((container.querySelector('input[type="date"]') as HTMLInputElement).value).toBe('');
    expect((screen.getByPlaceholderText('Montant minimum') as HTMLInputElement).value).toBe('');
    expect((screen.getByPlaceholderText('Montant maximum') as HTMLInputElement).value).toBe('');
    expect((screen.getByPlaceholderText('Nom du client...') as HTMLInputElement).value).toBe('');
  });
});
