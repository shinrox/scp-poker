import { PDS } from '@pure-ds/core';
import { css } from 'lit';

export const sidebarStyles = PDS.createStylesheet(css`
  :host {
    background-color: var(--color-gray-50);
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto 1fr;
    color: var(--color-text-primary);
    justify-items: center;
    border-bottom: 1px solid var(--color-secondary-300);

    p {
      margin: 0;
      font-weight: bold;
    }
  }

  @keyframes rotateBorder {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .sidebar__header {
    padding: var(--spacing-2);
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    grid-column: 1 / span 2;
    border-bottom: 1px solid var(--color-secondary-300);
    flex-wrap: wrap;

    .sidebar__round {
      flex: 1;
      text-align: center;
    }

    .sidebar__round-score {
      display: flex;
      justify-content: center;
      align-items: center;
      flex-flow: column;
      width: max-content;
      padding: var(--spacing-2);
      border-radius: var(--radius-sm);
      background-color: var(--color-surface-subtle);
      position: relative;
      overflow: hidden;
      z-index: 0;
    }

    .sidebar__round-score-value {
      display: grid;
      align-items: center;
      justify-content: center;
      grid-auto-flow: column;
    }
  }

  .sidebar__content {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    justify-content: center;
    align-items: center;
    grid-row: 2;
  }

  .sidebar__footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    gap: var(--spacing-4);
    padding-bottom: var(--spacing-2);
    grid-row: 2;

    .player-info {
      align-items: center;
      display: flex;
      flex: 1;
      gap: var(--spacing-1);
      justify-content: space-around;

      .player-info__cash,
      .player-info__hands,
      .player-info__discards {
        font-weight: bold;
        text-align: center;

        > span {
          font-weight: normal;
        }
      }

      .player-info__cash {
        background-color: var(--color-accent-300);
        color: var(--color-gray-50);
        flex-basis: 100%;
        padding: var(--spacing-4);
      }
    }
  }

  @media only screen and (min-width: 700px) {
    :host {
      height: 100vh;
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr auto;
      border-bottom: 0 none;
    }

    .sidebar__header {
      grid-column: 1;
      border-bottom: 0 none;
      padding: var(--spacing-2) var(--spacing-4);
      justify-items: center;
      display: grid;
      row-gap: var(--spacing-2);
      grid-template-columns: auto 1fr;
      grid-template-rows: auto 1fr;

      .sidebar__round-score {
        grid-column: 1 / -1;
      }
    }

    .sidebar__content {
      border-top: 1px solid var(--color-secondary-300);
      border-bottom: 1px solid var(--color-secondary-300);
    }

    .sidebar__footer {
      grid-row: 3;
      padding-bottom: var(--spacing-4);
    }
  }

  @media only screen and (min-height: 500px) and (min-width: 700px) {
    .sidebar__footer {
      padding-bottom: var(--spacing-4);
    }

    .sidebar__content {
      gap: var(--spacing-3);
    }

    .player-info {
      gap: var(--spacing-2);
      flex-wrap: wrap;
    }
  }

  .playing,
  .evaluating {
    .sidebar__round-score {
      &:before {
        content: '';
        position: absolute;
        left: -50%;
        top: -50%;
        width: 200%;
        height: 200%;
        background-color: var(--color-surface-subtle);
        background-repeat: no-repeat;
        background-size:
          50% 50%,
          50% 50%;
        background-position:
          0 0,
          100% 0,
          100% 100%,
          0 100%;

        background-image: conic-gradient(from 0deg, #000, #fafafa, #000);
        animation: rotateBorder 2s linear infinite;
        z-index: -2;
        border-radius: 8px;
      }

      &::after {
        content: '';
        position: absolute;
        z-index: -1;
        left: 4px;
        top: 4px;
        width: calc(100% - 8px);
        height: calc(100% - 8px);
        background: var(--color-surface-subtle);
        border-radius: 5px;
      }
    }
  }
`);
