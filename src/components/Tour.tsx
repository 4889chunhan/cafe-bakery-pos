import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGame } from '../state/GameContext';

export const TOUR_KEY = 'cafe-pos:tour-done';

/** Each step spotlights one part of the board. Text lives in strings.ts as tourN_title / tourN_body. */
const STEPS = ['.customer-panel', '.pos', '.order-panel', '.payment', '.restock-btn', '.header .stats'] as const;

export function tourSeen(): boolean {
  try {
    return localStorage.getItem(TOUR_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    localStorage.setItem(TOUR_KEY, '1');
  } catch {
    /* storage unavailable — the tour simply shows again next visit */
  }
}

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 6; // spotlight padding around the target
const GAP = 14; // space between spotlight and tooltip
const EDGE = 12; // minimum distance from the viewport edge

function placeTip(r: Rect, tw: number, th: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clampX = (x: number) => Math.max(EDGE, Math.min(x, vw - tw - EDGE));
  const clampY = (y: number) => Math.max(EDGE, Math.min(y, vh - th - EDGE));
  const right = r.left + r.width + GAP;
  const left = r.left - GAP - tw;
  const below = r.top + r.height + GAP;
  const above = r.top - GAP - th;
  if (right + tw <= vw - EDGE) return { left: right, top: clampY(r.top) };
  if (left >= EDGE) return { left, top: clampY(r.top) };
  if (below + th <= vh - EDGE) return { left: clampX(r.left), top: below };
  if (above >= EDGE) return { left: clampX(r.left), top: above };
  // Target fills the screen: float the tip inside it, near the top.
  return { left: clampX(r.left + GAP), top: clampY(r.top + GAP) };
}

export function Tour({ onClose }: { onClose: () => void }) {
  const { t, setPaused } = useGame();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [tip, setTip] = useState<{ left: number; top: number } | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const last = step === STEPS.length - 1;

  const finish = useCallback(() => {
    markSeen();
    onClose();
  }, [onClose]);

  useEffect(() => {
    setPaused(true);
    return () => setPaused(false);
  }, [setPaused]);

  const measure = useCallback(() => {
    const el = document.querySelector(STEPS[step]);
    if (!el) {
      setRect(null);
      return;
    }
    const b = el.getBoundingClientRect();
    setRect({ top: b.top - PAD, left: b.left - PAD, width: b.width + PAD * 2, height: b.height + PAD * 2 });
  }, [step]);

  // Bring the target into view, then measure it.
  useLayoutEffect(() => {
    document.querySelector(STEPS[step])?.scrollIntoView({ block: 'nearest' });
    measure();
    nextRef.current?.focus();
  }, [step, measure]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [measure]);

  // Place the tooltip once its own size is known.
  useLayoutEffect(() => {
    const tipEl = tipRef.current;
    if (!tipEl) return;
    const { width, height } = tipEl.getBoundingClientRect();
    if (!rect) {
      setTip({ left: (window.innerWidth - width) / 2, top: (window.innerHeight - height) / 2 });
      return;
    }
    setTip(placeTip(rect, width, height));
  }, [rect, step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      else if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, STEPS.length - 1));
      else if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  const n = step + 1;
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {rect ? (
        <div className="tour-spot" style={rect} aria-hidden />
      ) : (
        <div className="tour-dim" aria-hidden />
      )}
      <div
        ref={tipRef}
        className="tour-tip"
        style={tip ? { left: tip.left, top: tip.top } : { visibility: 'hidden' }}
      >
        <div className="tour-num" aria-hidden>
          {n}
        </div>
        <h3 id="tour-title" className="tour-title">
          {t(`tour${n}_title`)}
        </h3>
        <p className="tour-body">{t(`tour${n}_body`)}</p>
        <div className="tour-foot">
          <div className="tour-dots" aria-label={`${n} / ${STEPS.length}`}>
            {STEPS.map((_, i) => (
              <span key={i} className={i === step ? 'on' : ''} />
            ))}
          </div>
          <div className="tour-actions">
            {!last && (
              <button className="tour-skip" onClick={finish}>
                {t('tourSkip')}
              </button>
            )}
            {step > 0 && (
              <button className="tour-btn ghost" onClick={() => setStep(step - 1)}>
                {t('tourBack')}
              </button>
            )}
            <button ref={nextRef} className="tour-btn" onClick={last ? finish : () => setStep(step + 1)}>
              {last ? t('tourDone') : t('tourNext')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
