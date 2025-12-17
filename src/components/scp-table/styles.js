import { css } from 'lit';
import { PDS } from 'pure-ds';

export const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 98%;
    height: 100%;
    grid-template-rows: auto 1fr auto;
    grid-template-columns: 1fr;
    padding-bottom: 2rem;
    margin: 0 auto;
  }

  @keyframes discard-effect {
    0% {
      transform: translateX(0) rotate(0deg);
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
      transform: rotate(0deg);
    }
    25% {
      transform: rotate(2deg);
    }
    50% {
      transform: rotate(-2deg);
    }
    75% {
      transform: rotate(2deg);
    }
  }

  /* .table-hand-container {
    display: flex;
    justify-content: flex-end;
    max-width: 100%;
    white-space: nowrap;
    flex-direction: column;
    gap: var(--spacing-3);
    border-radius: var(--radius-xs);
    box-shadow: inset var(--shadow-md);
  } */

  .game-table__hand {
    display: flex;
    align-items: center;
    margin: 0 auto var(--spacing-5);
    padding-left: 1em;

    .scp-card {
      margin-left: -1em;
      transform: translate3d(0, 0, 0);
    }
  }

  .game-table__hand--selected {
    .scp-card {
      transform-origin: center center;

      &.discarding {
        animation: discard-effect 0.5s forwards;
        animation-delay: calc(0.1s + var(--index) * 0.1s);
      }

      &.playing {
        animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        animation-delay: calc(0.1s + var(--index) * 0.1s);
      }
    }
  }

  .game-table__player {
    display: flex;
    justify-content: space-between;
  }

  .game-table__hand--holding {
    .scp-card--dealing {
      transform: translateX(20vw) translateY(6vh) rotate(-80deg);
      opacity: 0;

      &.dealing {
        animation: dealing-effect 0.5s forwards;
        animation-delay: calc(0.1s + var(--index) * 0.1s);
      }
    }
  }

  .table-hand__actions {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-3);
    text-align: center;
  }

  .table-hand__sort-by {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: auto 1fr;
    justify-content: center;
    justify-items: center;
    column-gap: var(--spacing-2);
    row-gap: var(--spacing-2);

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
  }

  .game-table__content {
    grid-column: 1;
    grid-row: 2;
    display: grid;
    grid-template-rows: 1fr auto;
    grid-template-columns: 1fr;
    gap: var(--spacing-4);
  }

  .game-table__deck-info {
    display: grid;
    align-items: center;
    justify-items: center;
    grid-template-rows: 1fr auto;
    grid-template-columns: 1fr;
    min-width: 80px;
    row-gap: var(--spacing-2);
    margin: 0 var(--spacing-2);

    @media only screen and (min-width: 900px) {
      row-gap: var(--spacing-6);
      margin-right: var(--spacing-10);
    }

    > .game-table__deck-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      width: 100%;
      aspect-ratio: 5 / 7;

      > scp-card {
        position: absolute;
      }
    }
  }
`);
