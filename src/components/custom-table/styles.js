import { css } from 'lit';
import { PDS } from 'pure-ds';

export const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 100%;
    height: 100%;
    grid-template-rows: auto 1fr auto;
    grid-template-columns: 1fr 150px;
  }

  .table-hand-container {
    align-self: flex-end;
    display: flex;
    justify-content: center;
    max-width: 100%;
    overflow-x: auto;
    white-space: nowrap;
    flex-direction: column;
    gap: var(--spacing-3);
  }

  .table-hand {
    display: flex;
    gap: var(--spacing-3);
    padding: 3rem var(--spacing-3) var(--spacing-4);
    align-items: center;
    margin: 0 auto;
    min-width: 586px;
  }

  .table-hand__actions {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-3);
    margin-bottom: var(--spacing-3);
  }

  .table-hand__sort-by {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: auto 1fr;
    justify-content: center;
    justify-items: center;
    column-gap: var(--spacing-2);
    row-gap: var(--spacing-2);

    > button {
      grid-row: 2;
    }

    > h6 {
      margin: 0;
      grid-row: 1;
      grid-column: 1 / -1;
    }
  }

  .game-table__header {
    grid-column: 1;
    grid-row: 1;
  }

  .game-table__content {
    grid-column: 1;
    grid-row: 2;
    display: grid;
    grid-template-rows: auto 1fr auto;
    grid-template-columns: 1fr;
  }

  .game-table__sidebar {
    grid-column: 2;
    grid-row: 1 / span 2;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
  }
`);
