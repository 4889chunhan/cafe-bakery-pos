import { averageRating } from '../state/gameReducer';
import { randomSeed, useGame } from '../state/GameContext';

export function Header({ onHelp }: { onHelp: () => void }) {
  const { state, dispatch, t, money } = useGame();
  const avg = averageRating(state.ratings);

  const newGame = () => {
    if (window.confirm(t('newGameConfirm'))) dispatch({ type: 'NEW_GAME', seed: randomSeed(), now: Date.now() });
  };

  return (
    <header className="header">
      <div className="logo">
        <span className="logo-mark" aria-hidden>
          🥐
        </span>
        <span>
          Café Bakery <b>POS</b>
        </span>
      </div>

      <div className="stats">
        <div className="stat">
          <span className="stat-label">{t('revenue')}</span>
          <span className="stat-value accent">{money(state.revenueCents)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">{t('rating')}</span>
          <span className="stat-value">
            <span className="star">★</span> {state.ratings.length ? avg.toFixed(1) : '–'}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">{t('customersToday')}</span>
          <span className="stat-value">{state.customersToday}</span>
        </div>
      </div>

      <div className="header-actions">
        <button
          className="pill-btn"
          onClick={() => dispatch({ type: 'SET_LANG', lang: state.lang === 'en' ? 'zh' : 'en' })}
          aria-label="Switch language"
        >
          🌐 {t('langToggle')}
        </button>
        <button
          className="icon-btn"
          onClick={() => dispatch({ type: 'TOGGLE_SOUND' })}
          aria-pressed={state.sound}
          title={state.sound ? t('soundOn') : t('soundOff')}
          aria-label={state.sound ? t('soundOn') : t('soundOff')}
        >
          {state.sound ? '🔊' : '🔇'}
        </button>
        <button className="icon-btn help-btn" onClick={onHelp} title={t('tourHelp')} aria-label={t('tourHelp')}>
          ?
        </button>
        <button className="pill-btn ghost" onClick={newGame}>
          ↺ {t('newGame')}
        </button>
      </div>
    </header>
  );
}
