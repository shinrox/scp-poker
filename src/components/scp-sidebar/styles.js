import { PDS } from '@pure-ds/core';
import { css } from 'lit';

export const sidebarStyles = PDS.createStylesheet(css`
  :host {
    display: flex;
    justify-content: space-around;
    align-items: center;
    position: relative;
    gap: var(--spacing-3);

    p,
    h4,
    h5 {
      margin: 0;
      line-height: 1.5;
    }
  }

  .sidebar__round-info {
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
    flex-direction: column;
    gap: var(--spacing-1);
    padding: var(--spacing-2) 0;
    transform: scale(1);
    transform-origin: center bottom;

    .sidebar__round-score-value {
      display: grid;
      align-items: center;
      justify-content: center;
      grid-auto-flow: column;
    }
  }

  @keyframes pulse {
    50% {
      transform: scale(1.1);
    }
  }

  @keyframes wheel-flip {
    0% {
      transform: scale(1) rotateX(0deg);
      box-shadow: var(--shadow-sm);
      color: transparent;
    }
    40% {
      color: transparent;
    }
    50% {
      transform: scale(1.2) rotateX(360deg);
      box-shadow: var(--shadow-lg);
    }
    100% {
      transform: scale(1) rotateX(720deg);
      box-shadow: var(--shadow-sm);
    }
  }

  :host(.round-start) {
    .sidebar__round-info {
      animation: pulse 0.7s ease-in-out 2 both;
    }
  }

  .sidebar__round-score {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    padding: var(--spacing-2);
    border-radius: var(--radius-sm);
    border: 1px solid var(--scp-color-border-strong);
    position: relative;
    gap: var(--spacing-2);
    z-index: 0;
    width: 168px;

    @media only screen and (min-width: 500px) {
      width: 240px;
    }

    .sidebar__round-score-icon {
      vertical-align: middle;
    }
  }

  .sidebar__player-info {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-4);

    .sidebar__player-status {
      align-items: center;
      display: flex;
      flex: 1;
      gap: var(--spacing-2);
      justify-content: space-around;
      flex-wrap: wrap;
      flex-flow: row;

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
      border-top: 1px solid var(--scp-color-border);
      border-bottom: 1px solid var(--scp-color-border);
    }
  }

  @media only screen and (min-width: 650px) and (max-height: 800px) {
    :host {
      flex-flow: column;
      justify-content: space-between;
      align-items: center;
      gap: var(--spacing-5);

      .sidebar__round-info {
        padding: var(--spacing-1) 0;
      }

      .sidebar__round-score {
        width: 100%;
        padding: var(--spacing-3) var(--spacing-2);
      }
    }

    .sidebar__player-info {
      padding-top: var(--spacing-1);
      flex-flow: row;
      width: 100%;

      .sidebar__player-status {
        gap: var(--spacing-2);
        flex-wrap: wrap;
        flex-flow: row;
      }
    }
  }

  .hand__score {
    min-width: 50px;
    padding-top: var(--spacing-1);
    padding-bottom: var(--spacing-1);
    display: inline-flex;
    height: 40px;
    border-radius: var(--radius-sm);
    font-size: 1em;
    position: relative;
    box-shadow: var(--shadow-sm);

    &:before,
    span {
      position: absolute;
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      border-radius: var(--radius-sm);
      align-items: center;
      backface-visibility: hidden;
    }

    &:before {
      content: '';
      background-color: inherit;
      transform: rotateY(180deg);
    }

    &.hand__mult {
      background-color: var(--color-mult);
    }

    &.hand__chips {
      background-color: var(--color-chips);
    }
  }

  :host(.evaluating),
  :host(.scoring) {
    .hand__chips,
    .hand__mult {
      transform-style: preserve-3d;
      animation: wheel-flip 0.7s ease-in-out;
    }
  }

  :host(.scoring) {
    .player__score {
      animation: pulse 0.8s ease-in-out 0.3s 2;
    }
  }
`);
