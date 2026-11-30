import { useEffect, useRef } from 'react';
import { unavailableLines } from '../engine/orders';
import { patienceLevel } from '../engine/patience';
import { isRestockLocked, lowCount } from '../engine/stock';
import {
  emotionLine,
  renderOrderDialogue,
  smallTalkLine,
  substitutionLine,
  wrongChangeLine,
  wrongPaymentLine,
} from '../i18n/dialogue';
import type { Lang } from '../data/types';
import { patiencePct, type Message } from '../state/gameReducer';
import { randomSeed, useGame } from '../state/GameContext';

type Who = 'customer' | 'chatter' | 'player';

function messageText(m: Message, lang: Lang, reply: string): { who: Who; text: string } {
  switch (m.kind) {
    case 'order':
      return { who: 'customer', text: renderOrderDialogue(m.lines, m.payment, lang, m.variant) };
    case 'smalltalk':
      return { who: 'chatter', text: smallTalkLine(m.idx, lang) };
    case 'emotion':
      return { who: 'customer', text: emotionLine(m.key, lang, m.variant) };
    case 'playerUnavailable':
      return { who: 'player', text: reply };
    case 'substitution':
      return { who: 'customer', text: substitutionLine(m.orig, m.sub, lang) };
    case 'wrongPayment':
      return { who: 'customer', text: wrongPaymentLine(m.expected, lang) };
    case 'wrongChange':
      return { who: 'customer', text: wrongChangeLine(lang) };
  }
}

export function CustomerPanel() {
  const { state, dispatch, t, l } = useGame();
  const c = state.customer;
  const chatRef = useRef<HTMLDivElement>(null);
  const locked = isRestockLocked(state.stock);

  // A new customer starts at the top so the order is visible; later replies scroll into view.
  const seen = useRef<{ id: number | null; count: number }>({ id: null, count: 0 });
  useEffect(() => {
    const el = chatRef.current;
    if (!el || !c) return;
    const count = c.messages.length;
    const isNew = seen.current.id !== c.id;
    const grew = !isNew && count > seen.current.count;
    seen.current = { id: c.id, count };
    if (isNew) el.scrollTo({ top: 0 });
    else if (grew) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.id, c?.messages.length]);

  if (!c || state.phase === 'idle') {
    return (
      <section className="card panel customer-panel" aria-label={t('customerOrder')}>
        <div className="panel-head">
          <h2>{t('customerOrder')}</h2>
        </div>
        <div className="customer-empty">
          <div className="counter-art" aria-hidden>
            🧁☕🥐
          </div>
          <p className="muted">{t('emptyCounter')}</p>
          <button
            className="btn btn-accent btn-lg"
            disabled={locked}
            onClick={() => dispatch({ type: 'WELCOME', seed: randomSeed(), now: Date.now() })}
          >
            👋 {t('welcomeNext')}
          </button>
          {locked && (
            <p className="lock-msg" role="alert">
              🔴 {t('restockLock', { n: lowCount(state.stock) })}
            </p>
          )}
        </div>
      </section>
    );
  }

  const pct = patiencePct(c);
  const level = patienceLevel(pct);
  const needsReply = state.phase === 'ordering' && unavailableLines(c.target, state.stock).length > 0;

  return (
    <section className="card panel customer-panel" aria-label={t('customerOrder')}>
      <div className="customer-stage">
        <div className="customer-figure">
          <div className={`portrait portrait-${level}`} key={c.id}>
            <img src={`${import.meta.env.BASE_URL}images/customers/${c.avatar}.webp`} alt="" draggable={false} />
            <span className={`mood mood-${level}`} aria-hidden>
              {level === 'green' ? '🙂' : level === 'yellow' ? '😐' : '😠'}
            </span>
          </div>
          <div className="customer-name">{l(c.name)}</div>
        </div>

        <div className="chat" ref={chatRef} aria-live="polite">
          {c.messages.map((m, i) => {
            const { who, text } = messageText(m, state.lang, t('replyUnavailable'));
            return (
              <div key={i} className={`bubble ${who}`}>
                {text}
              </div>
            );
          })}
        </div>
      </div>

      {needsReply && (
        <div className="reply-row">
          <span className="muted small">{t('replyUnavailableHint')}</span>
          <button
            className="btn btn-reply"
            onClick={() => dispatch({ type: 'REPLY_UNAVAILABLE', seed: randomSeed(), now: Date.now() })}
          >
            💬 {t('replyUnavailable')}
          </button>
        </div>
      )}

      <div className="patience-box">
        <div className="patience-row">
          <span className="patience-label">{t('patience')}</span>
          <span className={`patience-secs ${level}`}>{Math.ceil(c.patienceMs / 1000)}s</span>
        </div>
        <div className="patience" role="progressbar" aria-label={t('patience')} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
          <div className={`patience-bar ${level}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </section>
  );
}
