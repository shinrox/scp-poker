import { css } from 'lit';
import { PDS } from '@pure-ds/core';

export const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 100%;
    height: 100%;
    grid-template-rows: 1fr;
    grid-template-columns: 1fr auto;
    margin: 0 auto;
    gap: var(--spacing-2);

    @media only screen and (min-height: 650px) {
      grid-template-rows: 1fr auto;
      grid-template-columns: 1fr;
    }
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

  @keyframes joking {
    0%,
    100% {
      transform: rotate(0deg);
      z-index: var(--z-tooltip);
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

  @keyframes bounce {
    0% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-20px);
    }
    100% {
      transform: translateY(0px);
    }
  }

  .game-table__hand-area {
    display: grid;
    justify-content: center;
    gap: var(--spacing-2);
    align-items: flex-end;
    grid-template-columns: 1fr;
    align-self: stretch;
    grid-template-rows: 1fr auto;

    > span {
      justify-self: center;
    }

    .none-selected {
      text-align: center;
      transition:
        color 0.2s linear,
        opacity 0.5s ease-in-out 0.3s,
        visibility 0.2s allow-discrete;
      color: var(--color-text-tips);
    }
  }

  .none-selected.hide {
    visibility: hidden;
    opacity: 0;
    color: transparent;
  }

  .none-selected.show {
    opacity: 1;
    visibility: visible;
    span {
      display: inline-block;
      will-change: translate;
      animation: bounce 2s ease-in-out infinite;
    }
  }

  .game-table__hand {
    display: flex;
    align-items: center;
    margin: 0 auto;
    width: 95%;

    @media only screen and (min-width: 700px) {
      width: 90%;
    }

    &:not(.holding) {
      cursor: progress;
      will-change: translate, rotate;
    }

    .scp-card {
      &:not(:first-child) {
        margin-left: -1em;
      }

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
          animation: evaluating 1.2s ease-in-out forwards;
          transform-origin: center bottom;
          animation-delay: calc(var(--index) * 0.3s);
        }
      }
    }

    .scp-card--dealing {
      transform: translateX(50vw) rotate(-80deg);
      opacity: 0;

      &.dealing {
        animation: dealing-effect 0.5s ease-in-out forwards;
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

    @media only screen and (min-height: 650px) {
      flex-direction: row;
      justify-content: center;
      align-items: center;
    }
  }

  .game-table__content {
    display: flex;
    gap: var(--spacing-2);
    justify-content: space-between;
    flex-direction: column;
    align-items: center;
    border-radius: var(--radius-sm);
    box-shadow: inset var(--shadow-lg);

    @media only screen and (min-height: 650px) {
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
    row-gap: var(--spacing-3);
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

  .game-table__header {
    display: grid;
    justify-content: center;
    gap: var(--spacing-2);
    align-items: flex-end;
    grid-template-columns: 1fr;
    align-self: stretch;
    grid-template-rows: 1fr auto;
    width: calc(100% - (var(--spacing-2) * 2));
    margin-left: var(--spacing-2);
    margin-top: var(--spacing-2);

    > span {
      justify-self: flex-end;
    }
  }

  .joker__placeholder {
    min-height: 100px;
    display: flex;
    width: 100%;
    justify-content: center;
    align-items: center;
  }

  .game-table__jokers {
    display: flex;
    align-items: center;
    width: 100%;
    border-radius: var(--radius-md);
  }

  .joker__item {
    margin-bottom: 0;
    position: relative;

    button {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
      aspect-ratio: 5 / 7;
      padding: var(--spacing-2) var(--spacing-3);
      opacity: 1;
    }

    &:hover,
    &:focus {
      opacity: 1;
      z-index: var(--z-dropdown);
    }

    &:not(:first-child) {
      margin-left: -0.8rem;
    }

    h5 {
      text-align: center;
      margin: 0;
    }

    .joker__item-footer {
      justify-content: space-between;
      align-items: center;
      font-size: 0.8em;
    }

    &.joking.scoring {
      animation: joking 1s ease-in-out forwards;
      transform-origin: center bottom;
      animation-delay: calc(var(--index) * 0.7s);

      .joker__score {
        opacity: 1;
        visibility: visible;
        transform: scaleY(1);
      }
    }

    .joker__score {
      opacity: 0;
      visibility: hidden;
      position: absolute;
      display: flex;
      flex-direction: column;
      padding: var(--spacing-1) var(--spacing-2);
      min-width: 100%;
      margin: 0 auto;
      color: var(--color-text-primary);
      border: 1px solid var(--scp-color-border);
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      gap: var(--spacing-2);
      top: calc(100% + 10px);
      left: 0;
      transform: scaleY(0);
      transition:
        transform,
        opacity 0.3s ease-in-out calc(var(--index) * 0.7s);
    }
  }

  @position-try --bottom-left {
    left: anchor(left);
  }

  @position-try --bottom-right {
    right: anchor(right);
    left: unset;
  }

  #joker-info {
    opacity: 0;
    margin: 0;
    inset: auto;
    position: absolute;
    top: calc(anchor(bottom) + var(--spacing-2));
    left: anchor(left);
    border: 1px solid var(--scp-color-border);
    width: 200px;
    position-try:
      most-width --bottom-right,
      --bottom-left;
    animation: fade-out 0.3s ease-out forwards;
    transform-origin: center top;
    will-change: visibility, opacity, scale;
    align-items: center;
    gap: var(--spacing-2);
    flex-flow: column;
    display: flex;

    &:popover-open {
      animation: fade-in 0.3s ease-out forwards;
    }

    &.selling {
      animation: fade-out 0.3s ease-out forwards;
    }

    h4,
    p {
      margin: 0;
    }
  }

  @keyframes fade-in {
    0% {
      opacity: 0;
      transform: scaleY(0);
      visibility: hidden;
    }

    100% {
      opacity: 1;
      transform: scaleY(1);
      visibility: visbile;
    }
  }

  @keyframes fade-out {
    0% {
      opacity: 1;
      transform: scaleY(1);
      visibility: visbile;
    }

    100% {
      opacity: 0;
      transform: scaleY(0);
      visibility: hidden;
    }
  }
`);
