import { calculateLoan } from './loanCalculation';

describe('calculateLoan', () => {
  const loan = {
    principal: 250000,
    annualRate: 5,
    years: 25,
    frequency: 12,
    extra: 0,
  };

  it('calculates the payment and total interest', () => {
    const result = calculateLoan(loan);
    expect(result.regularPayment).toBeCloseTo(1461.48, 2);
    expect(result.totalInterest).toBeCloseTo(188442.53, 2);
    expect(result.rows).toHaveLength(300);
    expect(result.rows.at(-1)?.balance).toBe(0);
  });

  it('handles zero interest and early payoff', () => {
    const result = calculateLoan({
      ...loan,
      principal: 1200,
      annualRate: 0,
      years: 1,
      extra: 100,
    });
    expect(result.regularPayment).toBe(100);
    expect(result.totalInterest).toBe(0);
    expect(result.rows).toHaveLength(6);
  });

  it('saves interest with extra payments', () => {
    const result = calculateLoan({ ...loan, extra: 500 });
    expect(result.rows.length).toBeLessThan(300);
    expect(result.interestSaved).toBeGreaterThan(0);
    expect(result.rows.at(-1)?.balance).toBe(0);
  });

  it('rejects invalid or unbounded inputs', () => {
    expect(() => calculateLoan({ ...loan, principal: NaN })).toThrow();
    expect(() => calculateLoan({ ...loan, years: 1000 })).toThrow();
    expect(() => calculateLoan({ ...loan, frequency: 0 })).toThrow();
    expect(() => calculateLoan({ ...loan, extra: -1 })).toThrow();
    expect(() =>
      calculateLoan({ ...loan, annualRate: 1000, years: 100 }),
    ).toThrow();
  });
});
