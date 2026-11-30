import { useState } from 'react';
import { imageUrl } from '../data/images';

/** Product photo with emoji fallback (same box size, so no layout shift). */
export function Thumb({ id, emoji, size = 'md' }: { id: string; emoji: string; size?: 'sm' | 'md' | 'lg' }) {
  const url = imageUrl(id);
  const [failed, setFailed] = useState(false);
  return (
    <div className={`thumb thumb-${size}`}>
      {url && !failed ? (
        <img src={url} alt="" loading="lazy" draggable={false} onError={() => setFailed(true)} />
      ) : (
        <span className="thumb-emoji" aria-hidden>
          {emoji}
        </span>
      )}
    </div>
  );
}
