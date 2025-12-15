import { css } from 'lit';
import { PDS } from 'pure-ds';

export const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 100%;
    height: 100%;
    grid-template-rows: auto 1fr auto;
    grid-template-columns: 1fr 120px;
    padding-bottom: 3rem;

    @media only screen and (min-width: 800px) {
      grid-template-columns: 1fr 170px;
    }
  }

  .table-hand-container {
    display: flex;
    justify-content: flex-end;
    max-width: 100%;
    overflow-x: auto;
    white-space: nowrap;
    flex-direction: column;
    gap: var(--spacing-3);
    border-radius: var(--radius-xs);
    box-shadow: inset var(--shadow-md);
    padding-left: var(--spacing-5);
    margin-left: var(--spacing-5);
  }

  .table-hand {
    display: flex;
    align-items: center;
    margin: 0 auto var(--spacing-5);

    .scp-card {
      margin-left: -1em;
    }
  }

  .table-hand__actions {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-3);
    text-align: center;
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
    grid-template-rows: 1fr auto;
    grid-template-columns: 1fr;
    gap: var(--spacing-4);
  }

  .game-table__sidebar {
    grid-column: 2;
    grid-row: 1 / span 2;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;

    > .game-table__deck-info {
      width: 100%;
      display: grid;
      align-items: center;
      justify-items: center;
      grid-template-rows: 1fr auto;
      grid-template-columns: 1fr;
      row-gap: var(--spacing-4);

      > .game-table__deck-container {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-4);
        align-items: center;
        justify-content: center;
        position: relative;
        margin: 0 auto;
        width: 100%;
        min-height: 100px;

        @media only screen and (min-width: 800px) {
          min-height: 160px;
        }

        > scp-card {
          position: absolute;
        }
      }
    }
  }
`);
