import { PDS } from 'pure-ds';
import { css } from 'lit';

export const sidebarStyles = PDS.createStylesheet(css`
  :host {
    background-color: var(--color-gray-50);
    display: grid;
    grid-template-rows: auto 1fr auto;
    height: 100vh;
    color: var(--color-text-primary);
    justify-items: center;
  }

  .sidebar__header {
    font-weight: bold;
    padding: var(--spacing-4);
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;

    p {
      margin: 0;
    }

    .sidebar__score {
      flex: 1;
      text-align: center;
    }
  }

  .sidebar__content {
    width: 100%;
    border-top: 1px solid var(--color-secondary-300);
    border-bottom: 1px solid var(--color-secondary-300);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    justify-content: flex-start;
    align-items: center;
  }

  .sidebar__footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    gap: var(--spacing-4);
    padding-bottom: var(--spacing-4);

    .sidebar__footer-actions {
      display: flex;
      flex-direction: row;
      justify-content: space-around;
      gap: var(--spacing-4);
      height: 100%;
      align-items: center;
    }

    .player-info {
      align-items: center;
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      gap: var(--spacing-2);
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
`);
