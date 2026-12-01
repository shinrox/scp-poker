import { PDS } from '@pure-ds/core';
import { css } from 'lit';

export const settingsStyles = PDS.createStylesheet(css`
  :host {
    display: block;
  }

  .settings__content {
    display: grid;
    gap: var(--spacing-5);
    padding: var(--spacing-2) 0;
  }

  .settings__field {
    display: grid;
    gap: var(--spacing-2);
  }

  .settings__field--row {
    grid-template-columns: 1fr auto;
    align-items: center;
  }

  .settings__label {
    font-size: var(--font-size-sm);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-secondary);
  }

  select {
    width: 100%;
    padding: var(--spacing-2) var(--spacing-3);
    border: var(--border-width-thin) solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    background: var(--surface-secondary);
    color: var(--color-text-primary);
    font-size: var(--font-size-base);
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }
  }

  .settings__hint {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
    font-style: italic;
  }

  .settings__clear {
    width: 100%;
    border-color: var(--scp-color-border);
    color: var(--color-text-secondary);
    font-size: var(--font-size-sm);

    &:hover,
    &:focus-visible {
      border-color: var(--scp-color-border-strong);
      color: var(--color-text-primary);
    }
  }

  .settings__confirm-backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal, 1000);
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: var(--spacing-4);

    @media only screen and (min-width: 480px) {
      align-items: center;
    }
  }

  .settings__confirm {
    background: var(--surface-overlay-bg, var(--surface-base-bg));
    border: 1px solid var(--scp-color-border-strong);
    border-radius: var(--radius-sm);
    padding: var(--spacing-4);
    width: 100%;
    max-width: 360px;
    display: grid;
    gap: var(--spacing-4);

    p {
      margin: 0;
      font-size: var(--font-size-sm);
      line-height: 1.6;
    }
  }

  .settings__confirm-actions {
    display: flex;
    gap: var(--spacing-3);
    justify-content: flex-end;
  }
`);
