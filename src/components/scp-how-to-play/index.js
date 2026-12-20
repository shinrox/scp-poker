import { PDS } from '@pure-ds/core';
import { LitElement, html, css } from 'lit';
import { msg, updateWhenLocaleChanges } from '@lit/localize';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
    padding: var(--spacing-2) 0;
  }

  .section {
    display: grid;
    gap: var(--spacing-2);
    padding: var(--spacing-3) 0;
    border-bottom: 1px solid var(--scp-color-border);

    &:last-child {
      border-bottom: none;
    }
  }

  h4 {
    margin: 0;
    font-size: var(--font-size-sm);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-secondary);
  }

  p {
    margin: 0;
    font-size: var(--font-size-sm);
    line-height: 1.6;
  }

  ul,
  ol {
    margin: 0;
    padding-left: var(--spacing-4);
    font-size: var(--font-size-sm);
    line-height: 1.8;
  }

  .kbd-table {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--spacing-1) var(--spacing-3);
    font-size: var(--font-size-sm);
  }

  kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.6em;
    padding: 1px var(--spacing-1);
    border: 1px solid var(--scp-color-border-strong);
    border-radius: var(--radius-sm);
    font-family: monospace;
    font-size: 0.75rem;
    background: var(--surface-secondary);
    color: var(--color-text-primary);
    justify-self: start;
  }

  .kbd-desc {
    color: var(--color-text-secondary);
    align-self: center;
  }
`);

class SCPHowToPlay extends LitElement {
  constructor() {
    super();
    updateWhenLocaleChanges(this);
  }

  async connectedCallback() {
    super.connectedCallback();
    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  render() {
    return html`
      <div class="section">
        <h4>${msg('Goal')}</h4>
        <p>
          ${msg(
            'Beat the score target each round by playing poker hands. Win rounds to earn chips, then spend them in the shop on jokers and vouchers before the next round begins.',
          )}
        </p>
      </div>

      <div class="section">
        <h4>${msg('Each Round')}</h4>
        <ol>
          <li>${msg('You are dealt 7 cards.')}</li>
          <li>
            ${msg(
              'Select up to 5 cards and press Play — or discard them to draw replacements.',
            )}
          </li>
          <li>
            ${msg(
              'Your hand is scored: base chips × multiplier, boosted by any active jokers.',
            )}
          </li>
          <li>
            ${msg(
              'Reach the round target before you run out of hands to advance.',
            )}
          </li>
          <li>
            ${msg(
              'Win the round to enter the shop and prepare for the next one.',
            )}
          </li>
        </ol>
      </div>

      <div class="section">
        <h4>${msg('Tips')}</h4>
        <ul>
          <li>
            ${msg(
              'Higher poker hands (Flush, Full House, etc.) have bigger base scores — aim for them when the cards allow.',
            )}
          </li>
          <li>
            ${msg(
              'Jokers that trigger on every hand (like +mult or +chips) compound fast — prioritise them early.',
            )}
          </li>
          <li>
            ${msg(
              'Discards are limited — use them to fish for a better hand, not to clear bad cards at random.',
            )}
          </li>
          <li>
            ${msg(
              'Vouchers are permanent upgrades. Extra hand slots and discard points pay off over many rounds.',
            )}
          </li>
          <li>
            ${msg(
              'Check the Hands tab to see which hands you have played and how their base score improves with use.',
            )}
          </li>
        </ul>
      </div>

      <div class="section">
        <h4>${msg('Keyboard Shortcuts — Start Screen')}</h4>
        <div class="kbd-table">
          <kbd>N</kbd><span class="kbd-desc">${msg('New game')}</span>
          <kbd>I</kbd
          ><span class="kbd-desc">${msg('Open info / how to play')}</span>
          <kbd>M</kbd><span class="kbd-desc">${msg('Settings')}</span>
        </div>
      </div>

      <div class="section">
        <h4>${msg('Keyboard Shortcuts — Game')}</h4>
        <div class="kbd-table">
          <kbd>Enter</kbd
          ><span class="kbd-desc">${msg('Play selected cards')}</span>
          <kbd>⌫</kbd
          ><span class="kbd-desc">${msg('Discard selected cards')}</span>
          <kbd>R</kbd><span class="kbd-desc">${msg('Sort hand by rank')}</span>
          <kbd>S</kbd><span class="kbd-desc">${msg('Sort hand by suit')}</span>
          <kbd>D</kbd><span class="kbd-desc">${msg('Deck info')}</span>
          <kbd>H</kbd><span class="kbd-desc">${msg('Hand scores')}</span>
          <kbd>J</kbd><span class="kbd-desc">${msg('Jokers catalog')}</span>
          <kbd>I</kbd><span class="kbd-desc">${msg('Info')}</span> <kbd>M</kbd
          ><span class="kbd-desc">${msg('Settings')}</span> <kbd>Q</kbd
          ><span class="kbd-desc">${msg('Quit game')}</span> <kbd>T</kbd
          ><span class="kbd-desc">${msg('Toggle theme')}</span>
        </div>
      </div>
    `;
  }
}

export default SCPHowToPlay;
customElements.define('scp-how-to-play', SCPHowToPlay);
