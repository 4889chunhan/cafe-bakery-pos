import { getItem } from '../data/menu';
import type { OrderLine } from '../data/types';
import { formatAmount } from '../engine/currency';
import { linePrice, orderTotal, unitPrice } from '../engine/pricing';
import { lineName, lineSummary } from '../i18n/format';
import { useGame } from '../state/GameContext';
import { Thumb } from './Thumb';

function lineThumb(line: OrderLine) {
  if (line.type === 'combo') return { id: line.combo.entreeId, emoji: '🍱' };
  const item = getItem(line.itemId);
  return { id: item.id, emoji: item.emoji };
}

export function OrderPanel({ onEditLine }: { onEditLine: (line: OrderLine) => void }) {
  const { state, dispatch, t, cur } = useGame();
  const editable = state.phase === 'ordering';
  const qty = state.cart.reduce((s, l) => s + l.qty, 0);

  return (
    <section className="card panel order-panel" aria-label={t('currentOrder')}>
      <div className="panel-head invoice-head">
        <h2>{t('currentOrder')}</h2>
        <span className="order-no">{t('orderNo', { n: String(state.orderNo).padStart(4, '0') })}</span>
      </div>

      <div className="order-lines">
        {state.cart.length === 0 && <p className="muted empty-note">{t('emptyOrder')}</p>}
        {state.cart.map((line) => {
          const th = lineThumb(line);
          const summary = lineSummary(line, state.lang);
          const canEdit = editable && line.type === 'item' && !!line.drink;
          return (
            <div className="order-line" key={line.uid}>
              <Thumb id={th.id} emoji={th.emoji} size="sm" />
              <div className="order-line-info">
                <div className="order-line-top">
                  <span className="order-line-name">{lineName(line, state.lang)}</span>
                  <span className="order-line-total accent">{formatAmount(linePrice(line, cur), cur)}</span>
                </div>
                <div className="accent small">{formatAmount(unitPrice(line, cur), cur)}</div>
                {summary && (
                  <button
                    className={`order-line-summary ${canEdit ? 'editable' : ''}`}
                    disabled={!canEdit}
                    onClick={() => canEdit && onEditLine(line)}
                    title={canEdit ? t('edit') : undefined}
                  >
                    {summary}
                    {canEdit && <span className="edit-pen"> ✎</span>}
                  </button>
                )}
                <div className="order-line-controls">
                  <div className="stepper">
                    <button
                      disabled={!editable}
                      onClick={() => dispatch({ type: 'SET_QTY', uid: line.uid, qty: line.qty - 1 })}
                      aria-label="−"
                    >
                      −
                    </button>
                    <span className="stepper-val">{line.qty}</span>
                    <button
                      disabled={!editable}
                      onClick={() => dispatch({ type: 'SET_QTY', uid: line.uid, qty: line.qty + 1 })}
                      aria-label="+"
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="trash"
                    disabled={!editable}
                    onClick={() => dispatch({ type: 'REMOVE_LINE', uid: line.uid })}
                    aria-label={t('remove')}
                    title={t('remove')}
                  >
                    🗑
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="order-foot">
        <div className="total-row">
          <div>
            <div className="total-label">{t('total')}</div>
            <div className="muted small">{t('itemsQty', { items: state.cart.length, qty })}</div>
          </div>
          <div className="total-value accent">{formatAmount(orderTotal(state.cart, cur), cur)}</div>
        </div>
        <button
          className="btn btn-green btn-block"
          disabled={!editable || state.cart.length === 0}
          onClick={() => dispatch({ type: 'START_CHECKOUT' })}
        >
          💳 {t('sendCheckout')}
        </button>
      </div>
    </section>
  );
}
