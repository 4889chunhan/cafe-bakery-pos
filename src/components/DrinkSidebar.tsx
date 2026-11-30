import { useState } from "react";
import type { DrinkOpts, MenuItem, OrderLine } from "../data/types";
import { SIZES } from "../data/types";
import { normalizeDrinkOpts } from "../engine/drink";
import { BOBAS, MILKS, newUid, SYRUPS } from "../engine/orders";
import { formatAmount } from "../engine/currency";
import { PRICE, unitPrice } from "../engine/pricing";
import { isLow } from "../engine/stock";
import { useGame } from "../state/GameContext";
import { Thumb } from "./Thumb";

export interface EditTarget {
  item: MenuItem;
  line?: OrderLine; // present when editing an existing cart line
}

const toggle = <T,>(arr: T[], v: T, max: number) =>
  arr.includes(v)
    ? arr.filter((x) => x !== v)
    : arr.length >= max
      ? arr
      : [...arr, v];

/** Right-hand customization sidebar for drinks (and bagels' cream cheese). */
export function DrinkSidebar({
  target,
  onClose,
}: {
  target: EditTarget;
  onClose: () => void;
}) {
  const { state, dispatch, t, l, cur, money } = useGame();
  const { item, line } = target;
  const editing = !!line;
  const spec = item.drink;

  const [opts, setOpts] = useState<DrinkOpts | null>(() =>
    spec
      ? normalizeDrinkOpts(
          item,
          line?.type === "item" ? (line.drink ?? {}) : {},
        )
      : null,
  );
  const [creamCheese, setCreamCheese] = useState(
    line?.type === "item" ? !!line.creamCheese : false,
  );

  const draft: OrderLine = {
    uid: line?.uid ?? newUid(),
    type: "item",
    itemId: item.id,
    qty: line?.qty ?? 1,
    ...(opts ? { drink: opts } : {}),
    ...(item.creamCheese ? { creamCheese } : {}),
  };
  const set = (patch: Partial<DrinkOpts>) =>
    opts && setOpts(normalizeDrinkOpts(item, { ...opts, ...patch }));
  const low = (id: string) => isLow(state.stock, id);
  const canSubmit = state.phase === "ordering";

  const submit = () => {
    if (!canSubmit) return;
    if (editing) dispatch({ type: "UPDATE_LINE", uid: line!.uid, line: draft });
    else dispatch({ type: "ADD_LINE", line: { ...draft, uid: newUid() } });
    onClose();
  };

  const Dot = ({ id }: { id: string }) =>
    low(id) ? <span className="low-dot" title={t("outOfStock")} /> : null;

  return (
    <aside className="sidebar" aria-label={t("customize")}>
      <div className="sidebar-head">
        <Thumb id={item.id} emoji={item.emoji} size="sm" />
        <div>
          <div className="muted small">{t("customize")}</div>
          <div className="sidebar-title">{l(item.name)}</div>
        </div>
        <button
          className="icon-btn sm"
          onClick={onClose}
          aria-label={t("close")}
        >
          ✕
        </button>
      </div>

      <div className="sidebar-body">
        {spec && opts && (
          <>
            <fieldset>
              <legend>{t("size")}</legend>
              <div className="seg">
                {SIZES.map((s, i) => (
                  <button
                    key={s}
                    className={opts.size === s ? "on" : ""}
                    onClick={() => set({ size: s })}
                  >
                    {s} oz
                    <small>{money(spec.prices[i])}</small>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>{t("temp")}</legend>
              <div className="seg">
                {(["hot", "iced"] as const).map((tp) => (
                  <button
                    key={tp}
                    className={opts.temp === tp ? "on" : ""}
                    disabled={!spec.temps.includes(tp)}
                    onClick={() => set({ temp: tp })}
                  >
                    {tp === "hot" ? "🔥" : "🧊"} {t(tp)}
                  </button>
                ))}
              </div>
            </fieldset>

            {spec.customizable && spec.milk !== "none" && (
              <fieldset>
                <legend>{t("milk")}</legend>
                <div className="opt-grid">
                  {spec.milk === "optional" && (
                    <button
                      className={opts.milk === null ? "on" : ""}
                      onClick={() => set({ milk: null })}
                    >
                      {t("noMilk")}
                    </button>
                  )}
                  {MILKS.map((m) => (
                    <button
                      key={m}
                      className={opts.milk === m ? "on" : ""}
                      disabled={low(m)}
                      onClick={() => set({ milk: m })}
                    >
                      <Dot id={m} />
                      {t(m)}
                      {["milk-soy", "milk-almond", "milk-oat"].includes(m) && (
                        <small>+{money(PRICE.nonDairy)}</small>
                      )}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {spec.customizable && (
              <fieldset>
                <legend>
                  {t("syrup")}{" "}
                  <small className="muted">+{money(PRICE.syrup)}</small>
                </legend>
                <div className="opt-grid">
                  {SYRUPS.map((s) => (
                    <button
                      key={s}
                      className={opts.syrups.includes(s) ? "on" : ""}
                      disabled={low(s) && !opts.syrups.includes(s)}
                      onClick={() => set({ syrups: toggle(opts.syrups, s, 2) })}
                    >
                      <Dot id={s} />
                      {t(s)}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {spec.addon === "shot" ? (
              spec.espresso || item.category === "coffee" ? (
                <fieldset>
                  <legend>{t("extras")}</legend>
                  <div className="opt-grid">
                    <button
                      className={opts.shot ? "on" : ""}
                      disabled={low("espresso") && !opts.shot}
                      onClick={() => set({ shot: !opts.shot })}
                    >
                      <Dot id="espresso" />
                      {t("extraShot")} <small>+{money(PRICE.shot)}</small>
                    </button>
                  </div>
                </fieldset>
              ) : null
            ) : (
              <fieldset>
                <legend>
                  {t("boba")}{" "}
                  <small className="muted">+{money(PRICE.boba)}</small>
                </legend>
                <div className="opt-grid">
                  {BOBAS.map((b) => (
                    <button
                      key={b}
                      className={opts.boba.includes(b) ? "on" : ""}
                      disabled={low(b) && !opts.boba.includes(b)}
                      onClick={() => set({ boba: toggle(opts.boba, b, 2) })}
                    >
                      <Dot id={b} />
                      {t(b)}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
          </>
        )}

        {item.creamCheese && (
          <fieldset>
            <legend>{t("extras")}</legend>
            <div className="opt-grid">
              <button
                className={creamCheese ? "on" : ""}
                disabled={low("creamcheese") && !creamCheese}
                onClick={() => setCreamCheese(!creamCheese)}
              >
                <Dot id="creamcheese" />
                {t("creamCheese")}{" "}
                <small>+{money(PRICE.creamCheese)}</small>
              </button>
            </div>
          </fieldset>
        )}
      </div>

      <div className="sidebar-foot">
        <div className="sidebar-price">
          <span className="muted">{t("price")}</span>
          <span className="accent">{formatAmount(unitPrice(draft, cur), cur)}</span>
        </div>
        <button
          className="btn btn-accent btn-block"
          disabled={!canSubmit}
          onClick={submit}
        >
          {editing ? t("saveChanges") : t("addToOrder")}
        </button>
      </div>
    </aside>
  );
}
