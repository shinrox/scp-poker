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

    @media only screen and (min-height: 540px) {
      grid-template-rows: 1fr auto;
      grid-template-columns: 1fr;
    }

    [popover] {
      color: var(--color-text-primary);
    }
  }

  /* -------------------------------------------------------------------------
   * CSS-only animations
   * deal and discard are handled by @lit-labs/motion in JS.
   * playing, evaluating, and joking are handled by GSAP in animations.js.
   * ------------------------------------------------------------------------ */

  @keyframes bounce {
    50% {
      translate: 0 -20px;
    }
  }

  /* -------------------------------------------------------------------------
   * Hand area layout
   * ------------------------------------------------------------------------ */

  .game-table__hand-area {
    display: grid;
    justify-content: center;
    gap: var(--spacing-2);
    align-items: flex-end;
    grid-template-columns: 1fr;
    align-self: stretch;
    grid-template-rows: auto 1fr auto;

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
    }

    .scp-card {
      &:not(:first-child) {
        margin-left: -1em;
      }

      /* .played preserves GSAP's final inline transform until next deal */
      &.played {
        z-index: 1;
      }
    }
  }

  /* -------------------------------------------------------------------------
   * Actions bar
   * ------------------------------------------------------------------------ */

  .table-hand__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--spacing-3);
    text-align: center;
    flex-direction: column;
    justify-content: center;

    @media only screen and (min-height: 540px) {
      flex-direction: row;
      justify-content: center;
      align-items: center;
    }
  }

  /* -------------------------------------------------------------------------
   * Game table content
   * ------------------------------------------------------------------------ */

  .game-table__content {
    display: flex;
    gap: var(--spacing-2);
    justify-content: space-between;
    flex-direction: column;
    align-items: center;
    border-radius: var(--radius-sm);
    border: 1px solid var(--scp-color-border);

    @media only screen and (min-height: 540px) {
      gap: var(--spacing-4);
    }
  }

  /* -------------------------------------------------------------------------
   * Deck info panel
   * ------------------------------------------------------------------------ */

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

  /* -------------------------------------------------------------------------
   * Header / joker row
   * ------------------------------------------------------------------------ */

  .game-table__header {
    display: grid;
    justify-content: center;
    gap: var(--spacing-2);
    align-items: flex-end;
    grid-template-columns: 1fr;
    align-self: stretch;
    grid-template-rows: 90px auto;
    width: calc(100% - (var(--spacing-2) * 2));
    margin-left: var(--spacing-2);
    margin-top: var(--spacing-2);

    > span {
      justify-self: flex-end;
    }
  }

  .joker__placeholder {
    height: 100%;
    display: flex;
    width: 100%;
    justify-content: center;
    align-items: center;
  }

  .game-table__jokers {
    display: flex;
    align-items: center;
    width: 100%;
    height: 90px;
    border-radius: var(--radius-md);
    overflow: visible;
    flex-shrink: 0;
  }

  .joker__item {
    margin-bottom: 0;
    position: relative;
    flex: 1 1 0;
    max-width: 70px;
    min-width: 0;
    color: var(--scp-color-shop-item-text);

    button {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-1);
      aspect-ratio: 5 / 7;
      width: 100%;
      height: 100%;
      padding: var(--spacing-1);
      opacity: 1;
      border-radius: var(--radius-md);
      border: var(--border-width-thin) solid var(--scp-color-border-strong);
      background-color: var(--scp-color-shop-item-bg);
      color: var(--scp-color-shop-item-text);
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

    &.scoring {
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
      color: var(--scp-color-shop-item-text);
      background-color: var(--scp-color-shop-item-bg);
      border: 1px solid var(--scp-color-border);
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      gap: var(--spacing-2);
      top: calc(100% + 10px);
      left: 0;
      transform: scaleY(0);
      transition:
        transform 0.3s ease-in-out,
        opacity 0.3s ease-in-out;
      z-index: var(--z-dropdown);
    }
  }

  /* -------------------------------------------------------------------------
   * Joker popover
   * ------------------------------------------------------------------------ */

  @position-try --flip-above {
    top: calc(anchor(top) - var(--spacing-2));
    translate: 0 -100%;
  }

  @position-try --align-right {
    left: unset;
    right: anchor(right);
  }

  #joker-info {
    opacity: 0;
    margin: 0;
    inset: auto;
    position: absolute;
    top: calc(anchor(bottom) + var(--spacing-2));
    left: anchor(left);
    border: 1px solid var(--scp-color-border);
    background-color: var(--scp-color-shop-item-bg);
    color: var(--scp-color-shop-item-text);
    width: 200px;
    position-try-fallbacks:
      --align-right,
      --flip-above,
      --flip-above --align-right;
    animation: fade-out 0.3s ease-out forwards;
    transform-origin: center top;
    align-items: center;
    gap: var(--spacing-2);
    flex-flow: column;
    display: flex;
    z-index: var(--z-dropdown);

    &:popover-open {
      animation: fade-in 0.3s ease-out forwards;
    }

    &.selling {
      animation: fade-out 0.3s ease-out forwards;
    }

    h4,
    p {
      margin: 0;
      color: inherit;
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
      visibility: visible;
    }
  }

  @keyframes fade-out {
    0% {
      opacity: 1;
      transform: scaleY(1);
      visibility: visible;
    }
    100% {
      opacity: 0;
      transform: scaleY(0);
      visibility: hidden;
    }
  }
`);
