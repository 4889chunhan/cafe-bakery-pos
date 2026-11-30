import { useState } from 'react';
import { COMBO_DRINKS, COMBO_ENTREES, COMBO_PRICE, DONUT_IDS, FRUIT_CUP, JUICE_FLAVORS } from '../data/combo';
import { MENU_BY_ID } from '../data/menu';
import type { ComboLine, JuiceFlavor, Temp } from '../data/types';
import { newUid } from '../engine/orders';
import { isLow } from '../engine/stock';
import { useGame } from '../state/GameContext';
import { Thumb } from './Thumb';

/** Three-column combo builder: Entree | Drink | Side (pos-ordering spec). */
export function ComboPicker() {
  const { state, dispatch, t, l, money } = useGame();
  const [entreeId, setEntree] = useState<string | null>(null);
  const [donuts, setDonuts] = useState<string[]>([]);
  const [drinkId, setDrink] = useState<string | null>(null);
  const [temp, setTemp] = useState<Temp | null>(null);
  const [juice, setJuice] = useState<JuiceFlavor | null>(null);
  const [fruit, setFruit] = useState(false);

  const low = (id: string) => isLow(state.stock, id);
  const entree = COMBO_ENTREES.find((e) => e.id === entreeId);
  const drink = COMBO_DRINKS.find((d) => d.id === drinkId);

  const entreeDone = !!entree && (!entree.donuts || donuts.length === 2);
  const drinkDone =
    !!drink && (!drink.temps || drink.temps.length < 2 || !!temp) && (!drink.juice || !!juice);
  const complete = entreeDone && drinkDone && fruit;

  const reset = () => {
    setEntree(null);
    setDonuts([]);
    setDrink(null);
    setTemp(null);
    setJuice(null);
    setFruit(false);
  };

  const add = () => {
    if (!complete || state.phase !== 'ordering') return;
    const line: ComboLine = {
      uid: newUid(),
      type: 'combo',
      qty: 1,
      combo: {
        entreeId: entree!.id,
        donuts: entree!.donuts ? [donuts[0], donuts[1]] : undefined,
        drinkId: drink!.id,
        temp: drink!.temps ? (drink!.temps.length === 1 ? drink!.temps[0] : temp!) : undefined,
        juice: drink!.juice ? juice! : undefined,
      },
    };
    dispatch({ type: 'ADD_LINE', line });
    reset();
  };

  const pickDrink = (id: string) => {
    setDrink(id);
    const d = COMBO_DRINKS.find((x) => x.id === id)!;
    setTemp(d.temps?.length === 1 ? d.temps[0] : null);
    setJuice(null);
  };

  return (
    <div className="combo">
      <div className="combo-head">
        <h3>{t('comboTitle')}</h3>
        <button className="btn btn-accent" disabled={!complete || state.phase !== 'ordering'} onClick={add}>
          ＋ {t('addCombo')} · {money(COMBO_PRICE)}
        </button>
      </div>
      <div className="combo-cols">
        <div className="combo-col">
          <h4>{t('comboEntree')}</h4>
          {COMBO_ENTREES.map((e) => {
            const out = e.donuts ? DONUT_IDS.every(low) : e.recipe.some(low);
            return (
              <button
                key={e.id}
                className={`combo-opt ${entreeId === e.id ? 'on' : ''}`}
                disabled={out}
                onClick={() => {
                  setEntree(e.id);
                  setDonuts([]);
                }}
              >
                <Thumb id={e.id} emoji={e.emoji} size="sm" />
                <span>{l(e.name)}</span>
                {out && <span className="low-dot" />}
              </button>
            );
          })}
          {entree?.donuts && (
            <div className="sub-pick">
              <div className="muted small">
                {t('comboDonuts')} ({donuts.length}/2)
              </div>
              <div className="opt-grid">
                {DONUT_IDS.map((d) => (
                  <button
                    key={d}
                    disabled={low(d) || donuts.length >= 2}
                    onClick={() => setDonuts([...donuts, d])}
                  >
                    {l(MENU_BY_ID[d].name)}
                  </button>
                ))}
              </div>
              {donuts.length > 0 && (
                <div className="chosen">
                  {donuts.map((d, i) => (
                    <span key={i} className="tag">
                      {l(MENU_BY_ID[d].name)}
                    </span>
                  ))}
                  <button className="link" onClick={() => setDonuts([])}>
                    {t('clear')}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="combo-col">
          <h4>{t('comboDrink')}</h4>
          <div className="muted small combo-note">{t('comboNoEspresso')}</div>
          {COMBO_DRINKS.map((d) => {
            const out = d.juice ? JUICE_FLAVORS.every((j) => low(j.stock)) : d.recipe.some(low);
            return (
              <button
                key={d.id}
                className={`combo-opt ${drinkId === d.id ? 'on' : ''}`}
                disabled={out}
                onClick={() => pickDrink(d.id)}
              >
                <Thumb id={d.id} emoji={d.emoji} size="sm" />
                <span>{l(d.name)}</span>
                {out && <span className="low-dot" />}
              </button>
            );
          })}
          {drink?.temps && drink.temps.length > 1 && (
            <div className="seg sub-pick">
              {drink.temps.map((tp) => (
                <button key={tp} className={temp === tp ? 'on' : ''} onClick={() => setTemp(tp)}>
                  {tp === 'hot' ? '🔥' : '🧊'} {t(tp)}
                </button>
              ))}
            </div>
          )}
          {drink?.juice && (
            <div className="sub-pick">
              <div className="muted small">{t('comboJuice')}</div>
              <div className="seg">
                {JUICE_FLAVORS.map((j) => (
                  <button key={j.id} className={juice === j.id ? 'on' : ''} disabled={low(j.stock)} onClick={() => setJuice(j.id)}>
                    {l(j.name)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="combo-col">
          <h4>{t('comboSide')}</h4>
          <button
            className={`combo-opt ${fruit ? 'on' : ''}`}
            disabled={low('fruitcup')}
            onClick={() => setFruit(!fruit)}
          >
            <Thumb id={FRUIT_CUP.id} emoji={FRUIT_CUP.emoji} size="sm" />
            <span>{l(FRUIT_CUP.name)}</span>
            {low('fruitcup') && <span className="low-dot" />}
          </button>
        </div>
      </div>
    </div>
  );
}
