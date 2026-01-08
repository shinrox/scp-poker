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
    flex-direction: column;
    gap: var(--spacing-1);
    padding: var(--spacing-2) 0;
    transform: scale(1);
    transform-origin: center bottom;
    will-change: scale;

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
    position: relative;
    gap: var(--spacing-2);
    z-index: 0;
    width: 168px;

    @media only screen and (min-width: 500px) {
      width: 240px;
    }

    .sidebar__round-score-icon {
      vertical-align: bottom;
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

  @media only screen and (min-width: 700px) {
    :host {
      flex-direction: column;
      justify-content: space-between;
      align-items: center;

      .sidebar__round-score {
        width: 100%;
        padding: var(--spacing-4) var(--spacing-2);
      }
    }

    .sidebar__player-info {
      padding-bottom: var(--spacing-4);
    }

    .sidebar__player-status {
      gap: var(--spacing-2);
      flex-wrap: wrap;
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

    .fire-icon {
      position: absolute;
      bottom: 0;
      visibility: hidden;
      translate: 0 0;
      transition: translate 1.3s ease-in-out 0.2s;
      z-index: -1;
    }

    &.hand__chips {
      .fire-icon {
        rotate: y 180deg;
      }
    }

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
      z-index: 0;
    }

    &:before {
      content: '';
      transform: rotateY(180deg);
      background-color: inherit;
    }
  }

  .on-fire {
    .fire-icon {
      translate: 0 -35px;
      visibility: visible;
      z-index: -1;
    }
  }

  :host:not(.holding) {
    .hand__score {
      transform-style: preserve-3d;
      will-change: scale, rotate, box-shadow;
    }
  }

  :host(.evaluating),
  :host(.scoring) {
    .hand__chips,
    .hand__mult {
      animation: wheel-flip 0.6s ease-in-out 1;
    }
  }

  :host(.scoring) {
    .player__score {
      animation: pulse 0.8s linear 0.5s 2;
    }
  }
`);
