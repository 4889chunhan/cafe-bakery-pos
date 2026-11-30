import { useEffect, useRef } from 'react';
import type { Lang } from '../data/types';
import type { Evaluation } from '../engine/evaluate';
import { emotionLine } from '../i18n/dialogue';
import { lineLabel } from '../i18n/format';
import { t as tr } from '../i18n/strings';
import { useGame } from '../state/GameContext';

function Stars({ value }: { value: number }) {
  return (
    <div className="stars" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={value >= i ? 'full' : value >= i - 0.5 ? 'half' : 'empty'}>
          ★
        </span>
      ))}
    </div>
  );
}

function mistakeList(ev: Evaluation, lang: Lang): string[] {
  const out: string[] = [];
  for (const l of ev.missing) out.push(tr(lang, 'ded_missing', { item: lineLabel(l, lang) }));
  for (const l of ev.extra) out.push(tr(lang, 'ded_extra', { item: lineLabel(l, lang) }));
  for (const { target, submitted } of ev.wrongQty)
    out.push(tr(lang, 'ded_wrongQty', { item: lineLabel(target, lang), want: target.qty, got: submitted.qty }));
  for (const d of ev.wrongCustom)
    out.push(
      tr(lang, 'ded_wrongCustom', {
        fields: d.fields.map((f) => tr(lang, `field_${f}`)).join(lang === 'zh' ? '、' : ', '),
        item: `${lineLabel(d.submitted, lang)} → ${lineLabel(d.target, lang)}`,
      }),
    );
  return out;
}

export function ResultCard() {
  const { state, dispatch, t, l, money } = useGame();
  const btn = useRef<HTMLButtonElement>(null);
  const r = state.result;
  useEffect(() => {
    if (r) btn.current?.focus();
  }, [r]);
  if (state.phase !== 'result' || !r) return null;

  const lang = state.lang;
  const mistakes = r.evaluation ? mistakeList(r.evaluation, lang) : [];
  const other = r.rating?.deductions.filter((d) => ['missedReply', 'payment', 'slow'].includes(d.reason)) ?? [];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t('resultTitle')}>
      <div className="modal card">
        <div className="muted small">
          {t('resultTitle')} · {l(r.customerName)}
        </div>
        <div className="result-quote">“{emotionLine(r.emotion, lang, r.variant)}”</div>
        {r.left ? (
          <h3 className="result-left">{t('customerLeft')}</h3>
        ) : (
          <Stars value={r.stars} />
        )}
        {r.left && r.emotion === 'leave' && <Stars value={0} />}

        <div className="result-amount">
          <span className="muted">{t('collected')}</span>
          <span className="accent">{money(r.collected)}</span>
        </div>

        {r.evaluation && (
          <div className="result-lists">
            {r.evaluation.correct.length > 0 && (
              <div>
                <h4>✅ {t('correctItems')}</h4>
                <ul>
                  {r.evaluation.correct.map((line) => (
                    <li key={line.uid}>
                      {line.qty} × {lineLabel(line, lang)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h4>{mistakes.length + other.length ? `⚠️ ${t('mistakes')}` : `🎉 ${t('noMistakes')}`}</h4>
              <ul className="mistakes">
                {mistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
                {other.map((d) => (
                  <li key={d.reason}>
                    {t(`ded_${d.reason}`)} (−{d.amount}★)
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {r.left && r.stars === 0 && r.emotion === 'leave' && <p className="muted">{t('ded_left')}</p>}

        <button ref={btn} className="btn btn-accent btn-block" onClick={() => dispatch({ type: 'DISMISS_RESULT' })}>
          {t('nextCustomer')} →
        </button>
      </div>
    </div>
  );
}
