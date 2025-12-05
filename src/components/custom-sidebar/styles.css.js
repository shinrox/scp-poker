import { PDS } from 'pure-ds';

export const sidebarStyles = PDS.createStylesheet(`
    #sidebar {
      background-color: var(--color-gray-50);
      display: grid;
      grid-template-rows: auto 1fr auto;
      height: 100vh;
      color: var(--color-text-primary);
      justify-items: center;

      > .sidebar__header {
        font-weight: bold;
        padding-top: var(--spacing-4);
        padding-bottom: var(--spacing-4);

        p { margin: 0 }
      }

      > .sidebar__content {
        width: 100%;
        align-items: center;
        border-top: 1px solid var(--color-secondary-300);
        border-bottom: 1px solid var(--color-secondary-300);
        display: flex;
        justify-content: center;
      }

      > .sidebar__footer {
        display: flex;
        flex-direction: row;
        align-items: center;
        width: 100%;
        padding: var(--spacing-4);
        gap: var(--spacing-2);

        > .sidebar__footer-actions {
          display: flex;
          flex-direction: column;
          justify-content: space-around;
          gap: var(--spacing-2);
          height: 100%;
        }

        > .player-info {
          align-items: center;
          display: flex;
          flex-basis: 100%;
          flex-wrap: wrap;
          gap: var(--spacing-2);
          justify-content: space-around;

          > .player-info__cash,
          .player-info__hands,
          .player-info__discards {
            font-weight: bold;
            text-align: center;

            > span {
              font-weight: normal;
            }
          }

          > .player-info__cash {
            background-color: var(--color-accent-300);
            color: var(--color-gray-50);
            flex-basis: 100%;
            padding: var(--spacing-4);
          }
        }
      }
    }

  `);
