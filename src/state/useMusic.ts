import { useEffect, useRef } from 'react';

const SRC = `${import.meta.env.BASE_URL}cafe-music.mp3`;
const VOLUME = 0.35;

/**
 * Loops the café background music while `on` is true.
 * Browsers block audio until the visitor interacts with the page, so if playback is refused
 * (e.g. music was left on from a previous visit) it retries on the first click or key press.
 */
export function useMusic(on: boolean) {
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!on) {
      audio.current?.pause();
      return;
    }
    if (!audio.current) {
      const a = new Audio(SRC);
      a.loop = true;
      a.volume = VOLUME;
      audio.current = a;
    }
    const a = audio.current;
    let cancelled = false;
    let retry: (() => void) | null = null;
    const stopRetry = () => {
      if (!retry) return;
      window.removeEventListener('pointerdown', retry);
      window.removeEventListener('keydown', retry);
      retry = null;
    };
    a.play().catch(() => {
      if (cancelled) return;
      retry = () => {
        stopRetry();
        a.play().catch(() => {});
      };
      window.addEventListener('pointerdown', retry);
      window.addEventListener('keydown', retry);
    });
    return () => {
      cancelled = true;
      stopRetry();
    };
  }, [on]);

  // Stop the music if the board unmounts.
  useEffect(() => () => audio.current?.pause(), []);
}
