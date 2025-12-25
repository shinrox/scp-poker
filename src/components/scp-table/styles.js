import { css } from 'lit';
import { PDS } from '@pure-ds/core';

export const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 98%;
    height: 100%;
    grid-template-rows: auto 1fr;
    grid-template-columns: 1fr;
    margin: 0 auto;
    max-width: 900px;
  }

  @keyframes discard-effect {
    0% {
      opacity: 1;
    }
    100% {
      transform: translateX(100vw) rotate(-80deg);
      opacity: 0;
    }
  }

  @keyframes dealing-effect {
    0% {
      transform: translateX(50vw) rotate(-80deg);
      opacity: 0;
    }
    100% {
      transform: translateX(0) rotate(0deg);
      opacity: 1;
    }
  }

  @keyframes shake {
    0%,
    100% {
      transform: translate3d(var(--move-x), var(--move-y), 0) rotate(0deg);
    }
    25% {
      transform: translate3d(var(--move-x), var(--move-y), 0) rotate(2deg);
    }
    50% {
      transform: translate3d(var(--move-x), var(--move-y), 0) rotate(-2deg);
    }
    75% {
      transform: translate3d(var(--move-x), var(--move-y), 0) rotate(2deg);
    }
  }

  @keyframes playing {
    0% {
      transform: translate3d(0, 0, 0);
    }

    100% {
      transform: translate3d(var(--move-x), var(--move-y), 0);
    }
  }

  @keyframes evaluating {
    0% {
      transform: translate3d(var(--move-x), var(--move-y), 0);
    }

    50% {
      transform: translate3d(var(--move-x), calc(-30px + var(--move-y)), 0);
    }

    100% {
      transform: translate3d(var(--move-x), var(--move-y), 0);
    }
  }

  .game-table__hand-area {
    display: flex;
    justify-content: flex-end;
    flex-direction: column;
    gap: var(--spacing-2);
    align-items: flex-end;

    @media only screen and (min-width: 900px) {
      gap: var(--spacing-2);
    }
  }

  .game-table__hand {
    order: 0;
    display: flex;
    align-items: center;
    margin: 0 auto;
    padding-left: 1em;

    &:not(.holding) {
      cursor: progress;
    }

    .scp-card {
      margin-left: -1em;

      &.discarding {
        animation: discard-effect 0.5s forwards;
        animation-delay: calc(0.05s + var(--index) * 0.1s);
      }

      &.playing {
        z-index: 1;
        animation: playing 0.5s ease-in-out forwards;
        animation-delay: calc(var(--index) * 0.25s);
      }

      &.played {
        z-index: 1;
        transform: translate3d(var(--move-x), var(--move-y), 0);
      }

      &.evaluating {
        z-index: 1;

        &.scoring {
          animation: evaluating 1s ease-in-out forwards;
          transform-origin: center bottom;
          animation-delay: calc(var(--index) * 0.2s);
        }
      }
    }

    .scp-card--dealing {
      transform: translateX(50vw) rotate(-80deg);
      opacity: 0;

      &.dealing {
        animation: dealing-effect 0.5s forwards;
        animation-delay: calc(0.1s + var(--index) * 0.1s);
      }
    }
  }

  .table-hand__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--spacing-3);
    text-align: center;
    flex-direction: column;

    @media only screen and (min-height: 500px) {
      flex-direction: row;
      justify-content: center;
      align-items: center;
    }
  }

  .table-hand__sort-by {
    display: none;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: auto 1fr;
    justify-content: center;
    justify-items: center;
    column-gap: var(--spacing-2);
    row-gap: var(--spacing-2);

    @media only screen and (min-height: 500px) {
      display: grid;
    }

    > button {
      grid-row: 2;
    }

    > h6 {
      margin: 0;
      grid-row: 1;
      grid-column: 1 / -1;
    }
  }

  .game-table__header {
    grid-column: 1;
    grid-row: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    overflow: hidden;
  }

  .game-table__content {
    grid-column: 1;
    grid-row: 2;
    display: flex;
    gap: var(--spacing-2);
    justify-content: center;
    align-items: flex-end;

    @media only screen and (min-height: 500px) {
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: var(--spacing-4);
    }
  }

  .game-table__deck-info {
    display: grid;
    align-items: center;
    justify-items: center;
    grid-template-rows: 1fr auto;
    grid-template-columns: 1fr;
    padding: 0 var(--spacing-4);
    row-gap: var(--spacing-2);
    margin-top: var(--spacing-2);

    @media only screen and (min-width: 900px) {
      row-gap: var(--spacing-3);
    }

    > .game-table__deck-container {
      display: grid;
      align-items: center;
      justify-content: center;
      grid-template-rows: 1fr;
      grid-auto-rows: 0;
      position: relative;
      width: 100%;
      aspect-ratio: 5 / 7;

      > scp-card {
        grid-row: 1;
        grid-column: 1;
      }
    }
  }

  .game-table__jokers {
    overflow-x: auto;

    .joker {
      aspect-ratio: 5 / 7;
      min-width: 100px;
      max-height: 140px;
      padding: var(--spacing-2);
      margin-bottom: 0;
    }

    .joker__bonus {
      display: flex;
      align-items: center;
      justify-content: space-between;

      pds-icon {
        vertical-align: text-bottom;
      }
    }
  }
`);
