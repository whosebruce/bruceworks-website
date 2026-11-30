import React from 'react';
import { dollars, money } from './tiers';
import { INSTALLMENTS } from '../../content/pricing';

// The "Pay once / Monthly payments" switch on /pricing/. It shows a build (Foundation, Operator and the add-ons in
// the estimator) spread over INSTALLMENTS.months equal monthly payments instead of one payment. Same total, nothing
// added. The audit, Command, monthly care and the websites don't change. The terms live in content/pricing.ts.

export type PayMode = 'once' | 'monthly';

const Ctx = React.createContext<{ mode: PayMode; setMode: (m: PayMode) => void }>({ mode: 'once', setMode: () => {} });
export const PayProvider = Ctx.Provider;
export const usePay = () => React.useContext(Ctx);

export const MONTHS = INSTALLMENTS.months;

/** Cents only when there are any: $163 stays $163, $162.5 reads $162.50. */
export const moneyExact = (n: number) => (Number.isInteger(n) ? money(n) : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }));
/** One of the equal monthly payments for a one-time amount. */
export const payment = (oneTime: number) => moneyExact(Math.round((oneTime / MONTHS) * 100) / 100);
/** Which tiers can be paid in installments: the builds, from content/pricing.ts. */
export const canSplit = (t: { id?: string }) => (INSTALLMENTS.tiers as readonly string[]).includes(t.id ?? '');

/** A tier's price and its "per" line: unchanged unless it's a build and the switch is on Monthly payments. */
export const tierPrice = (t: { id?: string; price: string; per?: string }, mode: PayMode) =>
  mode === 'monthly' && canSplit(t)
    ? { price: payment(dollars(t.price)), per: `a month · ${MONTHS} payments · ${t.price} total`, short: `/mo × ${MONTHS}` }
    : { price: t.price, per: t.per, short: '' };

const OPTIONS: [PayMode, string][] = [['once', 'Pay once'], ['monthly', `${MONTHS} payments`]];

export const PayToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { mode, setMode } = usePay();
  return (
    <div role="group" aria-label={`Show a build paid once or in ${MONTHS} monthly payments`} className={`inline-flex border-theme border-line bg-ground p-1 rounded-theme ${className}`}>
      {OPTIONS.map(([id, label]) => {
        const on = mode === id;
        return (
          <button key={id} type="button" aria-pressed={on} onClick={() => setMode(id)}
            className={`min-h-[44px] px-4 font-mono text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors rounded-theme focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal ${on ? 'bg-signal text-signal-ink' : 'text-ink-2 hover:text-ink'}`}>
            {label}
          </button>
        );
      })}
    </div>
  );
};
