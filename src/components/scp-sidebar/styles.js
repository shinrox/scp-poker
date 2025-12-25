import { PDS } from '@pure-ds/core';
import { css } from 'lit';

export const sidebarStyles = PDS.createStylesheet(css`
  :host {
    display: flex;
    justify-content: space-around;
    align-items: center;
    position: relative;
    gap: var(--spacing-2);

    p,
    h4,
    h5 {
      margin: 0;
    }

    &:before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;

      background-image: linear-gradient(
        -120deg,
        var(--color-gray-200),
        var(--color-primary-300),
        var(--color-gray-100)
      );
      background-size: 300% 300%;
      clip-path: polygon(
        0% 100%,
        3px 100%,
        3px 3px,
        calc(100% - 3px) 3px,
        calc(100% - 3px) calc(100% - 3px),
        3px calc(100% - 3px),
        3px 100%,
        100% 100%,
        100% 0%,
        0% 0%
      );
      border-radius: var(--radius-xs);
    }
  }

  .sidebar__round-info {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    gap: var(--spacing-1);
    padding: var(--spacing-2) 0;
    flex: 1;

    .sidebar__round-score-value {
      display: grid;
      align-items: center;
      justify-content: center;
      grid-auto-flow: column;
    }
  }

  .sidebar__round-score {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    width: max-content;
    padding: var(--spacing-2) var(--spacing-4);
    border-radius: var(--radius-sm);
    position: relative;
    gap: var(--spacing-2);
    z-index: 0;
    flex: 1;
  }

  .sidebar__player-info {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-4);
    flex: 1;

    .sidebar__player-status {
      align-items: center;
      display: flex;
      flex: 1;
      gap: var(--spacing-2);
      justify-content: space-around;
      flex-wrap: wrap;
      flex-direction: row;

      .sidebar__player-cash,
      .sidebar__player-hands,
      .sidebar__player-discards {
        text-align: center;

        > span {
          font-weight: normal;
        }
      }
    }
    .sidebar__player-cash {
      width: 100%;
      padding: var(--spacing-3) 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-2);
      box-shadow: inset var(--shadow-lg);
    }
  }

  @media only screen and (min-width: 650px) {
    :host {
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      gap: var(--spacing-3);

      .sidebar__round-score {
        width: 100%;
      }
    }
  }

  @media only screen and (min-height: 650px) and (min-width: 700px) {
    .sidebar__player-info {
      padding-bottom: var(--spacing-4);
    }

    .sidebar__player-status {
      gap: var(--spacing-2);
      flex-wrap: wrap;
    }
  }

  :host(.evaluating),
  :host(.playing) {
    &:before {
      background-image: linear-gradient(
        120deg,
        var(--color-success-600),
        var(--color-success-300),
        var(--color-success-600)
      );
    }
  }

  :host(.evaluating),
  :host(.playing) {
    &:before {
      transform-origin: center;
      will-change: transform, background-position;
      box-shadow: var(--shadow-lg);
      animation: rotateBorder 2.5s ease-in-out infinite;
    }
  }

  @keyframes rotateBorder {
    0% {
      background-position: 15% 0%;
    }
    50% {
      background-position: 85% 100%;
    }
    100% {
      background-position: 15% 0%;
    }
  }
`);
