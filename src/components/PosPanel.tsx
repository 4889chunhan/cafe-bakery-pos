import { useEffect, useMemo, useState } from 'react';
import { getActiveMenu } from '../data/menu';
import type { Category, Group, MenuItem } from '../data/types';
import { newUid } from '../engine/orders';
import { isItemAvailable, lowCount } from '../engine/stock';
import type { StringKey } from '../i18n/strings';
import { useGame } from '../state/GameContext';
import { ComboPicker } from './ComboPicker';
import { DrinkSidebar, type EditTarget } from './DrinkSidebar';
import { RestockView } from './RestockView';
import { Thumb } from './Thumb';

const CATEGORIES: { id: Category; icon: string; label: StringKey }[] = [
  { id: 'combo', icon: '🍱', label: 'categoryCombo' },
  { id: 'coffee', icon: '☕', label: 'categoryCoffee' },
  { id: 'milktea', icon: '🧋', label: 'categoryMilktea' },
  { id: 'pastry', icon: '🥐', label: 'categoryPastry' },
  { id: 'seasonal', icon: '⭐', label: 'categorySeasonal' },
];

const GROUPS: Record<Exclude<Category, 'combo'>, Group[]> = {
  coffee: ['espresso', 'brewed', 'tea'],
  milktea: ['milktea', 'refresher'],
  pastry: ['bakery', 'donut', 'bagel', 'cookie'],
  seasonal: ['seasonal-drink', 'seasonal-pastry'],
};

function startingPrice(item: MenuItem) {
  return item.drink ? item.drink.prices[0] : item.price!;
}

export function PosPanel({ edit, setEdit }: { edit: EditTarget | null; setEdit: (e: EditTarget | null) => void }) {
  const { state, dispatch, t, l, money } = useGame();
  const [category, setCategory] = useState<Category>('coffee');
  const [chip, setChip] = useState<Group | 'all'>('all');
  const [flash, setFlash] = useState<string | null>(null);

  const active = useMemo(() => getActiveMenu(new Date(), state.dailyNewId), [state.dailyNewId]);
  const lows = lowCount(state.stock);

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 1800);
    return () => clearTimeout(id);
  }, [flash]);

  // Opening an edit from the order panel jumps to that item's category.
  useEffect(() => {
    if (edit && edit.item.category !== category) {
      setCategory(edit.item.category);
      setChip('all');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edit]);

  const items =
    category === 'combo'
      ? []
      : active.filter((m) => m.category === category && (chip === 'all' || m.group === chip));

  const qtyInCart = (id: string) =>
    state.cart.reduce((s, line) => s + (line.type === 'item' && line.itemId === id ? line.qty : 0), 0);

  const plainLine = (id: string) =>
    state.cart.find((line) => line.type === 'item' && line.itemId === id && !line.drink && !line.creamCheese);

  const onCard = (item: MenuItem) => {
    if (!isItemAvailable(state.stock, item)) {
      setFlash(item.id);
      return;
    }
    if (item.kind === 'drink' || item.creamCheese) {
      setEdit({ item });
      return;
    }
    dispatch({ type: 'ADD_LINE', line: { uid: newUid(), type: 'item', itemId: item.id, qty: 1 } });
  };

  const minus = (item: MenuItem) => {
    const line = plainLine(item.id);
    if (line) dispatch({ type: 'SET_QTY', uid: line.uid, qty: line.qty - 1 });
  };

  const switchCategory = (c: Category) => {
    setCategory(c);
    setChip('all');
    setEdit(null);
  };

  const ordering = state.phase === 'ordering';

  return (
    <section className={`card pos ${edit ? 'with-sidebar' : ''}`} aria-label="POS">
      <nav className="rail" aria-label="Categories">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`rail-btn ${category === c.id && state.view === 'pos' ? 'on' : ''}`}
            onClick={() => {
              dispatch({ type: 'SET_VIEW', view: 'pos' });
              switchCategory(c.id);
            }}
          >
            <span className="rail-icon" aria-hidden>
              {c.icon}
            </span>
            <span>{t(c.label)}</span>
          </button>
        ))}
      </nav>

      <div className="pos-main">
        {state.view === 'restock' ? (
          <RestockView />
        ) : category === 'combo' ? (
          <ComboPicker />
        ) : (
          <>
            <div className="chips" role="tablist">
              {(['all', ...GROUPS[category]] as const).map((g) => {
                if (g !== 'all' && !active.some((m) => m.group === g)) return null;
                return (
                  <button
                    key={g}
                    role="tab"
                    aria-selected={chip === g}
                    className={`chip ${chip === g ? 'on' : ''}`}
                    onClick={() => setChip(g)}
                  >
                    {g === 'all' ? t('chipAll') : t(`group_${g}`)}
                  </button>
                );
              })}
            </div>

            <div className="grid">
              {items.map((item) => {
                const available = isItemAvailable(state.stock, item);
                const q = qtyInCart(item.id);
                const simple = item.kind === 'pastry' && !item.creamCheese;
                return (
                  <article
                    key={item.id}
                    className={`item-card ${available ? '' : 'unavailable'} ${q ? 'in-cart' : ''}`}
                  >
                    <button className="item-hit" onClick={() => onCard(item)} aria-label={l(item.name)} disabled={!ordering && available}>
                      <Thumb id={item.id} emoji={item.emoji} size="lg" />
                      {!available && <span className="low-dot card-dot" title={t('outOfStock')} />}
                      {item.seasonal && (
                        <span className="badge">{item.id === state.dailyNewId ? t('newBadge') : t('seasonalBadge')}</span>
                      )}
                    </button>
                    <div className="item-name">{l(item.name)}</div>
                    <div className="item-foot">
                      <div>
                        <div className="muted small">
                          {t('price')}
                          {item.drink ? ` · ${t('from')}` : ''}
                        </div>
                        <div className="item-price accent">{money(startingPrice(item))}</div>
                      </div>
                      <div className="qty-ctl">
                        {simple && q > 0 && (
                          <button className="sq" onClick={() => minus(item)} disabled={!ordering} aria-label="−">
                            −
                          </button>
                        )}
                        <span className={`qty ${q ? 'qty-on' : ''}`}>{q}</span>
                        <button className="sq" onClick={() => onCard(item)} disabled={!ordering} aria-label="+">
                          +
                        </button>
                      </div>
                    </div>
                    {flash === item.id && <div className="flash">{t('outOfStock')}</div>}
                  </article>
                );
              })}
            </div>
          </>
        )}

        {state.view === 'pos' && (
          <button className="restock-btn" onClick={() => dispatch({ type: 'SET_VIEW', view: 'restock' })}>
            <span className="restock-arrow">↓</span>
            <span>{t('goRestock')}</span>
            {lows > 0 && <span className="restock-badge">{lows}</span>}
          </button>
        )}
      </div>

      {edit && state.view === 'pos' && category !== 'combo' && (
        <DrinkSidebar key={(edit.line?.uid ?? '') + edit.item.id} target={edit} onClose={() => setEdit(null)} />
      )}
    </section>
  );
}
