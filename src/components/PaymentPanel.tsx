import { useState } from 'react';
import { PAYMENT_METHODS, type PaymentMethod } from '../data/types';
import { formatAmount, type Currency } from '../engine/currency';
import { denominationsFor } from '../engine/payment';
import { randomSeed, useGame } from '../state/GameContext';

const ICONS: Record<PaymentMethod, string> = {
  cash: '💵',
  credit: '💳',
  applepay: '📱',
  linepay: '🟩',
  student: '🎓',
  voucher: '🎟️',
  coupon: '🏷️',
};

/** Bills are 100 and up in both currencies ($1+, NT$100+); the rest are coins. */
const isBill = (d: number) => d >= 100;
const denomLabel = (d: number, cur: Currency) =>
  cur === 'TWD' ? (isBill(d) ? `NT$${d}` : `${d}`) : isBill(d) ? `$${d / 100}` : `${d}¢`;

function CashDrawer({
  tendered,
  cur,
  onConfirm,
}: {
  tendered: number;
  cur: Currency;
  onConfirm: (given: number) => void;
}) {
  const fmt = (n: number) => formatAmount(n, cur);
  const { t } = useGame();
  const [given, setGiven] = useState<number[]>([]);
  const sum = given.reduce((a, b) => a + b, 0);
  return (
    <div className="cash">
      <div className="cash-row">
        <span className="muted">{t('cashTendered')}</span>
        <b>{fmt(tendered)}</b>
      </div>
      <div className="denoms">
        {denominationsFor(cur).map((d) => (
          <button key={d} className={`denom ${isBill(d) ? 'bill' : 'coin'}`} onClick={() => setGiven([...given, d])}>
            {denomLabel(d, cur)}
          </button>
        ))}
      </div>
      <div className="cash-row">
        <span className="muted">{t('changeGiven')}</span>
        <b className="accent change-sum">{fmt(sum)}</b>
        <button className="link" disabled={!given.length} onClick={() => setGiven(given.slice(0, -1))}>
          {t('undo')}
        </button>
        <button className="link" disabled={!given.length} onClick={() => setGiven([])}>
          {t('clear')}
        </button>
      </div>
      <button className="btn btn-green btn-block" onClick={() => onConfirm(sum)}>
        ✓ {t('confirmChange')}
      </button>
    </div>
  );
}

export function PaymentPanel() {
  const { state, dispatch, t } = useGame();
  const enabled = state.phase === 'checkout';
  const { method, quote, cash, currency } = state.checkout;
  const fmt = (n: number) => formatAmount(n, currency);

  return (
    <section className={`card panel payment ${enabled ? 'active' : ''}`} aria-label={t('payment')}>
      <div className="panel-head">
        <h2>{t('payment')}</h2>
        {!enabled && <span className="muted small pay-hint">{t('paymentLocked')}</span>}
        {enabled && (
          <button className="btn btn-outline btn-sm" onClick={() => dispatch({ type: 'CANCEL_CHECKOUT' })}>
            {t('cancel')}
          </button>
        )}
      </div>

      <div className="pay-methods">
        {PAYMENT_METHODS.map((m) => (
          <button
            key={m}
            className={`pay-btn ${method === m ? 'on' : ''}`}
            disabled={!enabled}
            onClick={() => dispatch({ type: 'SELECT_PAYMENT', method: m, seed: randomSeed() })}
          >
            <span className="pay-icon" aria-hidden>
              {ICONS[m]}
            </span>
            <span className="pay-name">{t(`pay_${m}`)}</span>
            {(m === 'student' || m === 'voucher' || m === 'coupon') && (
              <span className="pay-tag">{t(`payNote_${m}`)}</span>
            )}
          </button>
        ))}
      </div>

      {enabled && quote && (
        <div className="quote">
          <div className="quote-lines">
            <span className="muted">{t('subtotal')}</span>
            <span>{fmt(quote.subtotal)}</span>
            <span className="muted">{t('discount')}</span>
            <span>{quote.discount ? fmt(-quote.discount) : fmt(0)}</span>
            <span className="quote-due-label">{t('due')}</span>
            <span className="quote-due accent">{fmt(quote.due)}</span>
          </div>
          {cash ? (
            <CashDrawer
              key={state.orderNo}
              tendered={cash.tendered}
              cur={currency}
              onConfirm={(given) => dispatch({ type: 'CONFIRM_PAYMENT', changeGiven: given })}
            />
          ) : (
            <button className="btn btn-green btn-block" onClick={() => dispatch({ type: 'CONFIRM_PAYMENT' })}>
              ✓ {t('confirmPayment')}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
