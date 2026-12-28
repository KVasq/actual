export type LoanInputs = {
  principal: number;
  annualRate: number;
  years: number;
  frequency: number;
  extra: number;
};

export function calculateLoan({
  principal,
  annualRate,
  years,
  frequency,
  extra,
}: LoanInputs) {
  if (
    !Number.isFinite(principal) ||
    principal <= 0 ||
    principal > 1e12 ||
    !Number.isFinite(annualRate) ||
    annualRate < 0 ||
    annualRate > 1000 ||
    !Number.isInteger(years) ||
    years < 1 ||
    years > 100 ||
    ![12, 26, 52].includes(frequency) ||
    !Number.isFinite(extra) ||
    extra < 0 ||
    extra > 1e12
  ) {
    throw new RangeError('Invalid loan details');
  }

  const periods = years * frequency;
  const rate = annualRate / 100 / frequency;
  const regularPayment =
    rate === 0
      ? principal / periods
      : (principal * rate) / -Math.expm1(-periods * Math.log1p(rate));
  if (!Number.isFinite(regularPayment) || regularPayment <= principal * rate) {
    throw new RangeError('Loan cannot be calculated accurately');
  }

  function amortize(extraPayment: number) {
    let balance = principal;
    let totalInterest = 0;
    const rows: {
      paymentNumber: number;
      principalPaid: number;
      interest: number;
      balance: number;
    }[] = [];

    for (let paymentNumber = 1; paymentNumber <= periods; paymentNumber++) {
      const interest = balance * rate;
      const payment =
        paymentNumber === periods
          ? balance + interest
          : Math.min(regularPayment + extraPayment, balance + interest);
      const principalPaid = Math.min(balance, payment - interest);
      balance = Math.max(0, balance - principalPaid);
      totalInterest += interest;
      rows.push({ paymentNumber, principalPaid, interest, balance });
      if (balance === 0) break;
    }

    return { rows, totalInterest };
  }

  const result = amortize(extra);
  const baseline = extra === 0 ? result : amortize(0);
  return {
    regularPayment,
    totalInterest: result.totalInterest,
    totalPaid: principal + result.totalInterest,
    interestSaved: Math.max(0, baseline.totalInterest - result.totalInterest),
    rows: result.rows,
  };
}
