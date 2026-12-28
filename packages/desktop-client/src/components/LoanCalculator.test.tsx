import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { TestProviders } from '#mocks';

import { LoanCalculator } from './LoanCalculator';

describe('LoanCalculator', () => {
  it('calculates a zero-interest loan with extra payments', async () => {
    const user = userEvent.setup();
    render(
      <TestProviders>
        <LoanCalculator />
      </TestProviders>,
    );

    for (const [label, value] of [
      ['Loan amount', '1200'],
      ['Annual interest rate (%)', '0'],
      ['Loan term (years)', '1'],
      ['Extra payment per period', '100'],
    ]) {
      const input = screen.getByLabelText(label);
      await user.clear(input);
      await user.type(input, value);
    }
    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(7);
    expect(screen.getByText('Payments: 6')).toBeInTheDocument();
    expect(within(table).getAllByRole('row')[6]).toHaveTextContent('0.00');
  });
});
