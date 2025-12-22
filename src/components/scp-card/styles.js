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
        will-change: transform, box-shadow;
        cursor: pointer;
      }

      &:disabled + label.placeholder {
        border-color: var(--color-gray-400);
        color: var(--color-accent-50);
      }

      &:disabled + label:not(.placeholder) {
        border-style: dashed;
        border-color: var(--color-gray-400);
        background-color: var(--color-gray-100);
        cursor: not-allowed;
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
      box-shadow: var(--shadow-md);
      width: var(--scp-card-width);
      height: auto;
      border: var(--border-width-thick) solid var(--color-primary-500);
      border-radius: var(--radius-sm);
      color: var(--color-gray-700);
      margin: 0;
      padding: 0;
      position: relative;
      font-size: 1.5rem;
      background-color: var(--color-gray-50);
      transform: translateX(var(--scp-card-x)) translateY(var(--scp-card-y));

      &:not(.static) {
        width: calc(var(--scp-card-width) * 0.8);

        @media only screen and (min-width: 780px) and (min-height: 600px) {
          width: var(--scp-card-width);
          font-size: 1.6rem;
        }

        @media only screen and (min-width: 1060px) and (min-height: 600px) {
          width: calc(var(--scp-card-width) * 1.2);
        }
      }

      &.suit-h,
      &.suit-d {
        color: var(--color-danger-400);
        border-color: var(--color-danger-400);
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
      box-shadow: var(--shadow-xl) !important;
      transform: scale(1.2) translateZ(100px);
      z-index: var(--z-dropdown);
    }
  }

  input[type='checkbox']:checked + label:not(.placeholder):not(.icon) {
    box-shadow: var(--shadow-lg);
    transform: scale(1) translateY(-20%) rotate(0deg);
  }

  @media (hover: none) {
    input[type='checkbox']:checked + label.placeholder:not(.icon) {
      box-shadow: var(--shadow-lg);
      transform: scale(1.2) translateZ(100px);
      z-index: var(--z-dropdown);
    }
  }
`);
