import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import CoreConsumer from '../core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
    color: var(--color-text-primary);
  }

  .next-round__container {
    padding: 0;
    display: grid;
    grid-template-rows: 1fr auto;
    max-height: 100%;
    overflow-y: auto;
    height: 100%;
  }

  .next-round__content {
    overflow-y: auto;
  }

  .next-round__score-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    border-bottom: 1px solid var(--color-border);
  }

  .score__round {
    border: 2px solid var(--color-border);
    padding: 10px;
    border-radius: var(--radius-sm);
    margin: 10px 0;
    vertical-align: middle;
    display: flex;
    align-items: center;
    flex-direction: column;
  }

  .next-round__header {
    display: grid;
    justify-content: center;
    grid-auto-flow: column;
    gap: var(--spacing-4);
    text-align: center;
    align-items: center;
    grid-template-columns: 1fr auto;

    h4 {
      grid-column: 1 / -1;
      grid-row: 1;
    }

    .header__icon {
      justify-self: flex-end;
      grid-column: 2;
      grid-row: 1;
    }
  }

  .next-round__score-footer {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .next-round__shop {
    display: grid;
    justify-content: center;
    align-items: start;
    grid-template-rows: max-content;
    grid-auto-rows: max-content;
    overflow: auto;
  }

  .shop__jokers {
    width: 100%;
    overflow-x: auto;
  }

  .next-round__shop-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .shop__jokers-item {
    max-height: 100%;
    overflow-y: auto;
    min-width: 200px;
    max-height: 208px;
    aspect-ratio: 5 / 7;
    display: grid;
    grid-template-rows: auto 1fr auto;
    margin-bottom: 0;

    .shop__joker-desc {
      overflow-y: auto;
      max-height: 100%;
    }
  }
`);

class SCPNextRound extends CoreConsumer {
  static properties = {
    activeModal: { type: String, state: true },
    activeModalTab: { type: String, state: true },
    buttons: { type: Array, state: true },
  };

  constructor() {
    super();
    this.adoptConsumers(['ui', 'game', 'player']);
    this.activeModalTab = 'score';

    if (this.ui) {
      this.activeModal = this.ui.activeModal;
      this.activeModalTab = this.ui.activeModalTab;
    }

    this.buttons = [{ label: 'Next round (Enter)' }, { label: 'Quit (Q)' }];
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  firstUpdated() {
    this.dialog = this.shadowRoot.getElementById('next-round-modal');
  }

  showModal() {
    this.classList.add('open');
    this.activeModal = this.ui?.activeModal;
    this.activeModalTab = this.ui?.activeModalTab;

    this.dialog.showModal();
  }

  closeModal() {
    this.classList.remove('open');
    this.dialog.closeModal();
  }

  playNextLevel(ev) {
    this.dispatchEvent(new CustomEvent('nextround', { ...ev, composed: true }));
  }

  showShop() {
    this.activeModalTab = 'shop';
  }

  onBuy(ev, type) {
    this.dispatchEvent(
      new CustomEvent('buy', {
        ...ev,
        bubbles: true,
        composed: true,
        detail: {
          uuid: ev.target.getAttribute('data-uuid'),
          type,
        },
      }),
    );
  }

  buyJoker(ev) {
    this.onBuy(ev, 'jokers');
  }

  buyVoucher(ev) {
    this.onBuy(ev, 'vouchers');
  }

  quitGame() {
    this.closeModal();
    this.dispatchEvent(
      new CustomEvent('quitgame', { bubbles: true, composed: true }),
    );
  }

  renderHeader() {
    let title = `ROUND ${this.game.round}`;
    let icon = 'poker-chip';
    let info = this.player.score;

    if (this.activeModalTab === 'shop') {
      title = 'SHOP';
      icon = 'coins';
      info = this.player.chips;
    }

    return html`<h4>${title}</h4>
      <span class="header__icon">
        <pds-icon
          sprite="/src/icons/scp-icons.svg"
          size="30px"
          icon="${icon}"
        ></pds-icon>
        ${info}
      </span>`;
  }

  renderScore() {
    return html`
      <div class="next-round__content">
        <div class="score__wrapper">
          ${this.game.roundScores.map(
            score => html`
              <p class="next-round__score-item surface-description">
                <strong class="score__item-label surface-title">
                  ${unsafeHTML(score.label)}
                </strong>
                <span class="score__item-value">
                  <pds-icon
                    sprite="/src/icons/scp-icons.svg"
                    icon="coin-vertical"
                  ></pds-icon>
                  ${score.chips}
                </span>
              </p>
            `,
          )}
        </div>
      </div>
      <div class="next-round__score-footer">
        <button class="btn-primary" type="button" @click=${this.showShop}>
          CASH OUT
          <pds-icon sprite="/src/icons/scp-icons.svg" icon="coins"></pds-icon>
          ${this.game.totalPayout}
        </button>
      </div>
    `;
  }

  renderShop() {
    return html`
      <div class="next-round__shop">
        <div class="shop__jokers">
          <pds-scrollrow snap="start">
            ${this.game.jokers.map(
              joker => html`
                <article class="card shop__jokers-item">
                  <h4 class="surface-title">${joker.name}</h4>

                  <div
                    class="flex justify-between align-center shop__joker-desc"
                  >
                    <p class="surface-description">
                      ${unsafeHTML(joker.description)}
                    </p>
                  </div>

                  <div class="flex justify-center align-center gap-sm">
                    <span class="shop__joker-bonus">
                      <span>
                        <pds-icon
                          sprite="/src/icons/scp-icons.svg"
                          icon="poker-chip"
                          size="sm"
                        ></pds-icon>
                        +${joker.bonusChips}
                      </span>
                      <span>
                        <pds-icon icon="x" size="sm"></pds-icon>
                        +${joker.bonusMultiplier}
                      </span>
                    </span>
                    <button
                      data-uuid=${joker.uuid}
                      class="btn-primary btn-sm"
                      type="button"
                      @click=${this.buyJoker}
                      ?disabled=${joker.sold || joker.price > this.player.chips}
                    >
                      BUY
                      <pds-icon
                        sprite="/src/icons/scp-icons.svg"
                        icon="coin-vertical"
                        size="sm"
                      ></pds-icon>
                      ${joker.price}
                    </button>
                  </div>
                </article>
              `,
            )}
          </pds-scrollrow>
        </div>

        <div class="shop__vouchers">
          ${this.game.vouchers.map(
            voucher => html`
              <div class="card">
                <strong class="surface-title"> ${voucher.name} </strong>

                <div class="flex justify-between align-center shop__joker-desc">
                  <p class="surface-description">
                    ${unsafeHTML(voucher.description)}
                  </p>
                </div>

                <div class="flex justify-center align-center gap-sm">
                  <span class="shop__joker-bonus">
                    <span>
                      <pds-icon
                        sprite="/src/icons/scp-icons.svg"
                        icon="hand"
                        size="sm"
                      ></pds-icon>
                      +${voucher.bonusHand}
                    </span>
                    <span>
                      <pds-icon
                        sprite="/src/icons/scp-icons.svg"
                        icon="trash-simple"
                        size="sm"
                      ></pds-icon>
                      +${voucher.bonusDiscards}
                    </span>
                  </span>
                  <button
                    data-uuid=${voucher.uuid}
                    ?disabled=${voucher.sold ||
                    voucher.price > this.player.chips}
                    class="btn-primary btn-sm"
                    type="button"
                    @click=${this.buyVoucher}
                  >
                    BUY
                    <pds-icon
                      sprite="/src/icons/scp-icons.svg"
                      icon="coin-vertical"
                      size="sm"
                    ></pds-icon>
                    ${voucher.price}
                  </button>
                </div>
              </div>
            `,
          )}
        </div>
      </div>
      <div class="next-round__shop-footer">
        <button class="btn-outline" type="button" @click=${this.quitGame}>
          quit
        </button>
        <button class="btn-primary" type="button" @click=${this.playNextLevel}>
          play next
        </button>
      </div>
    `;
  }

  renderContent() {
    const contentTemplate = {
      score: this.renderScore,
      shop: this.renderShop,
    };

    const content = contentTemplate[this.activeModalTab];

    if (content) {
      return content.call(this);
    }

    return null;
  }

  render() {
    return html`
      <scp-dialog id="next-round-modal" hide-close no-cancel>
        <div slot="header" class="next-round__header">
          ${this.renderHeader()}
        </div>
        <div class="next-round__container surface-base">
          ${this.renderContent()}
        </div>
      </scp-dialog>
    `;
  }
}

export default SCPNextRound;
