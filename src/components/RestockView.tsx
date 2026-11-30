import { ALL_STOCK } from '../data/menu';
import { STOCK_GROUP_NAMES, type StockGroup } from '../data/stock';
import { isLow, lowUnits } from '../engine/stock';
import { useGame } from '../state/GameContext';

const GROUP_ORDER: StockGroup[] = ['coffee', 'milk', 'syrup', 'sauce', 'tea', 'fruit', 'boba', 'other', 'pastry'];

export function RestockView() {
  const { state, dispatch, t, l } = useGame();
  const low = lowUnits(state.stock);

  return (
    <div className="restock">
      <div className="restock-head">
        <div>
          <h3>📦 {t('restockTitle')}</h3>
          <span className={`muted small ${low.length ? 'warn' : ''}`}>
            {low.length ? `🔴 ${t('lowItems', { n: low.length })}` : `🟢 ${t('allGood')}`}
          </span>
        </div>
        <div className="restock-actions">
          <button
            className="btn btn-accent"
            disabled={!low.length}
            onClick={() => dispatch({ type: 'RESTOCK', ids: low })}
          >
            {t('restockAllLow')}
          </button>
          <button className="btn btn-outline" onClick={() => dispatch({ type: 'SET_VIEW', view: 'pos' })}>
            ← {t('backToPos')}
          </button>
        </div>
      </div>

      <div className="restock-groups">
        {GROUP_ORDER.map((g) => (
          <section key={g} className="restock-group">
            <h4>{l(STOCK_GROUP_NAMES[g])}</h4>
            <div className="restock-list">
              {ALL_STOCK.filter((s) => s.group === g).map((s) => {
                const level = state.stock[s.id] ?? 0;
                const isOut = isLow(state.stock, s.id);
                const queued = state.restockQueue.indexOf(s.id);
                return (
                  <div key={s.id} className={`stock-row ${isOut ? 'is-low' : ''}`}>
                    <span className={`light ${isOut ? 'red' : 'green'}`} aria-label={isOut ? 'low' : 'ok'} />
                    <span className="stock-name">{l(s.name)}</span>
                    <div className="stock-bar">
                      <div style={{ width: `${(level / s.max) * 100}%` }} />
                    </div>
                    <span className="stock-count">
                      {level}/{s.max}
                    </span>
                    <button
                      className="btn btn-sm"
                      disabled={queued >= 0 || level === s.max}
                      onClick={() => dispatch({ type: 'RESTOCK', ids: [s.id] })}
                    >
                      {queued >= 0 ? t('restocking') : t('restock')}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
