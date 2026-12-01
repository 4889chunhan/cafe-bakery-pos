import { useState } from 'react';
import { getItem } from './data/menu';
import type { OrderLine } from './data/types';
import { CustomerPanel } from './components/CustomerPanel';
import type { EditTarget } from './components/DrinkSidebar';
import { Header } from './components/Header';
import { OrderPanel } from './components/OrderPanel';
import { PaymentPanel } from './components/PaymentPanel';
import { PosPanel } from './components/PosPanel';
import { ResultCard } from './components/ResultCard';
import { Tour, tourSeen } from './components/Tour';
import { GameProvider, useGame } from './state/GameContext';
import { useMusic } from './state/useMusic';

function Board() {
  const { state, dispatch } = useGame();
  const [edit, setEdit] = useState<EditTarget | null>(null);
  const [touring, setTouring] = useState(() => !tourSeen());
  useMusic(state.sound);

  const onEditLine = (line: OrderLine) => {
    if (line.type !== 'item') return;
    if (state.view !== 'pos') dispatch({ type: 'SET_VIEW', view: 'pos' });
    setEdit({ item: getItem(line.itemId), line });
  };

  return (
    <div className="app">
      <Header onHelp={() => setTouring(true)} />
      <main className="board">
        <div className="col-left">
          <CustomerPanel />
          <OrderPanel onEditLine={onEditLine} />
        </div>
        <div className="col-right">
          <PaymentPanel />
          <PosPanel edit={edit} setEdit={setEdit} />
        </div>
      </main>
      <ResultCard />
      {touring && <Tour onClose={() => setTouring(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Board />
    </GameProvider>
  );
}
