import { PDS } from '@pure-ds/core';
import { css } from 'lit';

export const sidebarStyles = PDS.createStylesheet(css`
  :host {
    display: flex;
    justify-content: space-around;
    align-items: center;

    p {
      margin: 0;
      font-weight: bold;
    }
  }

  .sidebar__header {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;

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
    flex-flow: column;
    width: max-content;
    padding: var(--spacing-2) var(--spacing-4);
    border-radius: var(--radius-sm);
    position: relative;
    z-index: 0;
  }

  .sidebar__content {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    justify-content: center;
    align-items: center;
  }

  .sidebar__footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-4);

    .player-info {
      align-items: center;
      display: flex;
      flex: 1;
      gap: var(--spacing-1);
      justify-content: space-around;
      flex-wrap: wrap;
      flex-flow: row;

      .player-info__cash,
      .player-info__hands,
      .player-info__discards {
        font-weight: bold;
        text-align: center;

        > span {
          font-weight: normal;
        }
      }
    }
    .player-info__cash {
      width: 100%;
      padding: var(--spacing-3) 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  @media only screen and (min-width: 700px) {
    :host {
      height: 100vh;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
    }

    .sidebar__header {
      grid-column: 1;
      padding: var(--spacing-2) var(--spacing-4);
      justify-items: center;
      row-gap: var(--spacing-2);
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

  .sidebar__round-score {
    &:before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;

      background-image: linear-gradient(
        120deg,
        var(--color-danger-300),
        #000,
        var(--color-danger-300)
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
      will-change: background-position;
    }
  }

  .sidebar__content.playing,
  .sidebar__content.evaluating {
    .sidebar__round-score {
      &:before {
        background-image: linear-gradient(
          120deg,
          var(--color-success-300),
          var(--color-primary-300),
          var(--color-success-300)
        );
        animation: rotateBorder 2s linear infinite;
      }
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
