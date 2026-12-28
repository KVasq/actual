import { useState } from 'react';
import type { FormEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Input } from '@actual-app/components/input';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { useFormat } from '#hooks/useFormat';

import { FinancialText } from './FinancialText';
import { calculateLoan } from './loanCalculation';
import { MOBILE_NAV_HEIGHT } from './mobile/MobileNavTabs';
import { Page } from './Page';

const initialLoan = {
  principal: 250000,
  annualRate: 5,
  years: 25,
  frequency: 12,
  extra: 0,
};

export function LoanCalculator() {
  const { t } = useTranslation();
  const format = useFormat();
  const [result, setResult] = useState(() => calculateLoan(initialLoan));
  const [hasError, setHasError] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const nextResult = calculateLoan({
        principal: Number(data.get('principal')),
        annualRate: Number(data.get('annualRate')),
        years: Number(data.get('years')),
        frequency: Number(data.get('frequency')),
        extra: Number(data.get('extra')),
      });
      setResult(nextResult);
      setHasError(false);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      setHasError(true);
    }
  }

  function money(value: number) {
    return format(Math.round(value * 100), 'financial');
  }

  return (
    <Page header={t('Loan calculator')}>
      <View
        style={{ maxWidth: 1000, gap: 20, paddingBottom: MOBILE_NAV_HEIGHT }}
      >
        <p>
          <Trans>
            Estimate loan payments and the effect of extra payments.
          </Trans>
        </p>
        <form onSubmit={onSubmit}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            <label>
              <Trans>Loan amount</Trans>
              <br />
              <Input
                name="principal"
                type="number"
                min="0.01"
                max="1000000000000"
                step="any"
                defaultValue={initialLoan.principal}
                required
              />
            </label>
            <label>
              <Trans>Annual interest rate (%)</Trans>
              <br />
              <Input
                name="annualRate"
                type="number"
                min="0"
                max="1000"
                step="any"
                defaultValue={initialLoan.annualRate}
                required
              />
            </label>
            <label>
              <Trans>Loan term (years)</Trans>
              <br />
              <Input
                name="years"
                type="number"
                min="1"
                max="100"
                step="1"
                defaultValue={initialLoan.years}
                required
              />
            </label>
            <label>
              <Trans>Payment frequency</Trans>
              <br />
              <select name="frequency" defaultValue={initialLoan.frequency}>
                <option value="12">{t('Monthly')}</option>
                <option value="26">{t('Fortnightly')}</option>
                <option value="52">{t('Weekly')}</option>
              </select>
            </label>
            <label>
              <Trans>Extra payment per period</Trans>
              <br />
              <Input
                name="extra"
                type="number"
                min="0"
                max="1000000000000"
                step="any"
                defaultValue={initialLoan.extra}
                required
              />
            </label>
          </View>
          <View style={{ marginTop: 16 }}>
            <Button type="submit" variant="primary">
              <Trans>Calculate</Trans>
            </Button>
          </View>
        </form>
        {hasError ? (
          <p role="alert">
            <Trans>
              These loan details cannot be calculated accurately. Check the
              values and try again.
            </Trans>
          </p>
        ) : (
          <section aria-live="polite">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
              <div>
                <Trans>Regular payment</Trans>:{' '}
                <FinancialText>{money(result.regularPayment)}</FinancialText>
              </div>
              <div>
                <Trans>Total interest</Trans>:{' '}
                <FinancialText>{money(result.totalInterest)}</FinancialText>
              </div>
              <div>
                <Trans>Total paid</Trans>:{' '}
                <FinancialText>{money(result.totalPaid)}</FinancialText>
              </div>
              <div>
                <Trans>Interest saved</Trans>:{' '}
                <FinancialText>{money(result.interestSaved)}</FinancialText>
              </div>
              <div>
                <Trans>Payments</Trans>: {result.rows.length}
              </div>
            </View>
            <div style={{ overflowX: 'auto', marginTop: 20 }}>
              <table
                style={{
                  width: '100%',
                  textAlign: 'left',
                  borderCollapse: 'collapse',
                }}
              >
                <thead>
                  <tr>
                    <th>
                      <Trans>Payment</Trans>
                    </th>
                    <th>
                      <Trans>Principal</Trans>
                    </th>
                    <th>
                      <Trans>Interest</Trans>
                    </th>
                    <th>
                      <Trans>Balance</Trans>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map(row => (
                    <tr
                      key={row.paymentNumber}
                      style={{ borderTop: `1px solid ${theme.tableBorder}` }}
                    >
                      <td>{row.paymentNumber}</td>
                      <td>
                        <FinancialText>
                          {money(row.principalPaid)}
                        </FinancialText>
                      </td>
                      <td>
                        <FinancialText>{money(row.interest)}</FinancialText>
                      </td>
                      <td>
                        <FinancialText>{money(row.balance)}</FinancialText>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </View>
    </Page>
  );
}
