import { PDS } from '@pure-ds/core';
import { css } from 'lit';

export const styles = PDS.createStylesheet(css`
  :host {
    display: flex;
    flex: 1;
    justify-content: center;

    input[type='checkbox'] {
      opacity: 0;
      position: absolute;
      appearance: none;
      z-index: -1;

      &:not(:disabled) + label {
        cursor: pointer;
        border-color: currentColor;

        &:not(.holding) {
          pointer-events: none;
        }

        &.placeholder,
        &.suit-back {
          pointer-events: all;
        }

        &.placeholder {
          font-size: 1.7rem;
          cursor: default;
        }

        &.suit-back {
          padding: var(--spacing-2);
        }

        &.suit-d,
        &.suit-h {
          color: var(--color-red-suits);
        }

        &.suit-c,
        &.suit-s {
          color: var(--color-black-suits);
        }

        &.suit-back {
          color: var(--scp-color-card-back);
          background-color: var(--scp-color-card-back-bg);
        }
      }

      &:disabled + label.placeholder {
        color: var(--color-input-disabled-text);
        background-color: var(--color-input-disabled-bg);
      }

      &:disabled + label.suit-back {
        pointer-events: none;
        color: var(--scp-color-border);
      }

      &:disabled + label:not(.placeholder) {
        border-style: dashed;
        background-color: var(--color-input-disabled-bg);
        cursor: not-allowed;
        color: var(--color-input-disabled-text);
      }
    }

    label {
      user-select: none;
      display: flex;
      justify-content: center;
      align-items: center;
      transition:
        transform 0.2s ease-in-out;
      transform-origin: center bottom;
      aspect-ratio: 5 / 7;
      flex: 1;
      max-width: 100px;
      height: auto;
      border: var(--border-width-medium) solid;
      border-radius: var(--radius-sm);
      margin: 0;
      padding: 0;
      position: relative;
      font-size: 1.5rem;
      background-color: var(--scp-color-card-bg);
      transform: translateX(var(--scp-card-x)) translateY(var(--scp-card-y));
      font-weight: var(--font-weight-medium);
      opacity: 1;

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      &:not(.static) {
        @media only screen and (min-width: 860px) and (min-height: 680px) {
          font-size: 1.6rem;
        }
      }

      &::after {
        display: block;
        position: absolute;
        top: 0;
        left: 5px;
        line-height: 1;
        font-size: 1.2em;
      }

      &.suit-s::after {
        content: '\\2660';
      }
      &.suit-h::after {
        content: '\\2665';
      }
      &.suit-d::after {
        content: '\\2666';
      }
      &.suit-c::after {
        content: '\\2663';
      }

      &:not(.placeholder) {
        .scp__card-lvl {
          opacity: 0;
          visibility: hidden;
        }
      }
    }
  }

  .scp-card__info {
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.5s ease-in-out;
    position: absolute;
    bottom: 110%;
    left: 0;
    display: flex;
    flex-direction: column;
    padding: var(--spacing-1) var(--spacing-2);
    min-width: 100%;
    margin: 0 auto;
    color: var(--scp-color-card-text-tips);
    background-color: var(--scp-color-card-bg);
    border: 1px solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    font-size: 0.8rem;
    gap: var(--spacing-2);

    div {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  }

  :host([scoring]) {
    .scp-card__info {
      transition: opacity 0.3s ease-in-out calc(var(--index) * 0.3s);
      visibility: visible;
      opacity: 1;
    }
  }

  .scp__card-lvl {
    font-size: 0.75rem;
    position: absolute;
    bottom: 0;
    left: var(--spacing-1);
  }

  @media (pointer: fine) {
    input[type='checkbox']:hover + label:not(.icon, .suit-back),
    input[type='checkbox']:focus-visible + label:not(.icon, .suit-back) {
      .scp-card__info,
      .scp__card-lvl {
        visibility: visible;
        opacity: 1;
      }
    }

    input[type='checkbox']:not(:disabled):hover + label.suit-back,
    input[type='checkbox']:not(:disabled):focus-visible + label.suit-back {
      border-style: dashed;
    }

    input[type='checkbox']:hover:not(:disabled) + label:not(.icon, .static),
    input[type='checkbox']:focus-visible:not(:disabled) + label:not(.icon, .static) {
      transform: scale(1.1) translateZ(100px);
      z-index: var(--z-dropdown);
      outline: var(--border-width-medium) solid currentColor;
    }
  }

  input[type='checkbox']:checked:not(:disabled)
    + label:not(.placeholder, .icon) {
    transform: scale(1) translateY(-20%);
  }


  @media (pointer: coarse) {
    input[type='checkbox']:hover + label:not(.icon, .suit-back),
    input[type='checkbox']:focus-visible + label:not(.icon, .suit-back) {
      .scp-card__info,
      .scp__card-lvl {
        visibility: visible;
        opacity: 1;
      }
    }

`);
