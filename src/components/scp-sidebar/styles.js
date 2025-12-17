import { PDS } from '@pure-ds/core';
import { css } from 'lit';

export const sidebarStyles = PDS.createStylesheet(css`
  :host {
    background-color: var(--color-gray-50);
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto 1fr;
    color: var(--color-text-primary);
    justify-items: center;
    border-bottom: 1px solid var(--color-secondary-300);

    p {
      margin: 0;
    }
  }

  .sidebar__header {
    font-weight: bold;
    padding: var(--spacing-2);
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    grid-column: 1 / span 2;
    border-bottom: 1px solid var(--color-secondary-300);

    .sidebar__score {
      flex: 1;
      text-align: center;
    }
  }

  .sidebar__content {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    justify-content: center;
    align-items: center;
    grid-row: 2;
  }

  .sidebar__footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    gap: var(--spacing-4);
    padding-bottom: var(--spacing-2);
    grid-row: 2;

    .player-info {
      align-items: center;
      display: flex;
      flex: 1;
      gap: var(--spacing-1);
      justify-content: space-around;

      .player-info__cash,
      .player-info__hands,
      .player-info__discards {
        font-weight: bold;
        text-align: center;

        > span {
          font-weight: normal;
        }
      }

      .player-info__cash {
        background-color: var(--color-accent-300);
        color: var(--color-gray-50);
        flex-basis: 100%;
        padding: var(--spacing-4);
      }
    }
  }

  @media only screen and (min-width: 700px) {
    :host {
      height: 100vh;
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr auto;
      border-bottom: 0 none;
    }

    .sidebar__header {
      grid-column: 1;
      border-bottom: 0 none;
    }

    .sidebar__content {
      border-top: 1px solid var(--color-secondary-300);
      border-bottom: 1px solid var(--color-secondary-300);
    }

    .sidebar__footer {
      grid-row: 3;
      padding-bottom: var(--spacing-4);
    }
  }

  @media only screen and (min-height: 500px) and (min-width: 700px) {
    .sidebar__header {
      padding: var(--spacing-4);
    }

    .sidebar__footer {
      padding-bottom: var(--spacing-4);
    }

    .sidebar__content {
      gap: var(--spacing-3);
    }

    .player-info {
      gap: var(--spacing-2);
      flex-wrap: wrap;
    }
  }
`);
