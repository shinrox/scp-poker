import { createContext } from '@lit/context';

export const gameContext = createContext(Symbol('game-context'));
export const playerContext = createContext(Symbol('player-context'));
export const tableContext = createContext(Symbol('table-context'));
export const croupierContext = createContext(Symbol('croupier-context'));
export const scoreContext = createContext(Symbol('score-context'));
export const uiContext = createContext(Symbol('ui-context'));
