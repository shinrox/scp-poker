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
`);
