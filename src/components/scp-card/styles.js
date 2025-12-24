import { PDS } from '@pure-ds/core';
import { css } from 'lit';

export const styles = PDS.createStylesheet(css`
  :host {
    display: block;

    input[type='checkbox'] {
      opacity: 0;
      position: absolute;
      appearance: none;

      &:not(:disabled) + label {
        will-change: transform;
        cursor: pointer;

        &:not(.holding) {
          pointer-events: none;
        }

        &.placeholder,
        &.cover {
          pointer-events: all;
        }
      }

      &:disabled + label.placeholder {
        color: var(--color-input-disabled-text);
        background-color: var(--color-input-disabled-bg);
      }

      &:disabled + label:not(.placeholder) {
        border-style: dashed;
        background-color: var(--color-input-disabled-bg);
        cursor: not-allowed;
        color: var(--color-input-disabled-text);
      }

      &:not(:disabled) + label {
        &.suit-d,
        &.suit-h {
          color: var(--color-danger-400);
          border-color: var(--color-danger-400);
        }
      }
    }

    label {
      user-select: none;
      display: flex;
      justify-content: center;
      align-items: center;
      transition:
        box-shadow 0.2s ease-in-out,
        transform 0.2s ease-in-out;
      transform-origin: center bottom;
      aspect-ratio: 5 / 7;
      width: var(--scp-card-width);
      height: auto;
      border: var(--border-width-thick) solid var(--color-primary-500);
      border-radius: var(--radius-sm);
      margin: 0;
      padding: 0;
      position: relative;
      font-size: 1.5rem;
      background-color: var(--color-surface-base);
      transform: translateX(var(--scp-card-x)) translateY(var(--scp-card-y));

      &:not(.static) {
        width: calc(var(--scp-card-width) * 0.8);

        @media only screen and (min-width: 860px) and (min-height: 600px) {
          width: var(--scp-card-width);
          font-size: 1.6rem;
        }
      }

      &::after {
        display: block;
        position: absolute;
        top: 0;
        left: 5px;
        line-height: 1;
        font-size: 1.1em;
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
    }
  }

  @media (hover: hover) {
    input[type='checkbox']:hover:not(:disabled) + label,
    input[type='checkbox']:focus:not(:disabled) + label {
      border-style: dotted;
      transform: scale(1.2) translateZ(100px);
      z-index: var(--z-dropdown);
    }
  }

  input[type='checkbox']:checked + label:not(.placeholder):not(.icon) {
    transform: scale(1) translateY(-20%) rotate(0deg);
  }

  @media (hover: none) {
    input[type='checkbox']:checked + label.placeholder:not(.icon) {
      transform: scale(1.2) translateZ(100px);
      z-index: var(--z-dropdown);
    }
  }
`);
