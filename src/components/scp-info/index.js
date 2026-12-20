import { PDS } from '@pure-ds/core';
import { LitElement, html, css } from 'lit';
import { msg, updateWhenLocaleChanges } from '@lit/localize';
import { BASE_URL } from '../../core/utils/paths.js';

const GITHUB_URL = 'https://github.com/shinrox/scp-poker';
const LIT_URL = 'https://lit.dev/';
const PDS_URL = 'https://puredesignsystem.z6.web.core.windows.net/storybook/';
const BMC_URL = 'https://buymeacoffee.com/shinrox';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
    padding: var(--spacing-2) 0;
  }

  .info-section {
    display: grid;
    gap: var(--spacing-2);
    padding: var(--spacing-3) 0;
    border-bottom: 1px solid var(--scp-color-border);

    &:last-child {
      border-bottom: none;
    }
  }

  .info-section h4 {
    margin: 0;
    font-size: var(--font-size-sm);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-secondary);
  }

  .info-section p {
    margin: 0;
    font-size: var(--font-size-sm);
    line-height: 1.6;
  }

  .info-footer {
    padding-top: var(--spacing-2);
  }

  a {
    color: var(--color-info-500, #1a73e8);
  }

  .bmc-link {
    display: inline-block;
    opacity: 0.8;
    transition: opacity 0.2s;
    &:hover {
      opacity: 1;
    }
  }

  .bmc-img {
    height: 36px;
    width: auto;
    display: block;
  }
`);

class SCPInfo extends LitElement {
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
      <div class="info-section">
        <h4>${msg('About')}</h4>
        <p>
          ${msg(
            'S.C.P. Poker is a browser-based poker card game with an SCP Foundation thematic twist. Beat score targets across rounds using cards, jokers, and vouchers.',
          )}
        </p>
      </div>

      <div class="info-section">
        <h4>${msg('Built with')}</h4>
        <p>
          <a href=${LIT_URL} target="_blank" rel="noopener noreferrer">Lit</a>
          ${msg('— web components library by Google.')}
        </p>
        <p>
          <a href=${PDS_URL} target="_blank" rel="noopener noreferrer"
            >Pure Design System</a
          >
          ${msg('— design system and component library.')}
        </p>
      </div>
      <div class="info-section">
        <h4>${msg('Privacy & Cookies')}</h4>
        <p>
          ${msg(
            'This site uses cookies solely to remember your preferences (theme, language) and game progress. No personal data is collected, sold, or shared with third parties.',
          )}
        </p>
        <p>
          ${msg(
            'Analytics cookies are optional and only activated with your consent. You can withdraw consent at any time by clearing your browser storage.',
          )}
        </p>
      </div>

      <div class="info-section">
        <h4>${msg('Terms of Use')}</h4>
        <p>
          ${msg(
            'S.C.P. Poker is free to play and provided as-is, with no warranties. The source code is open and shared under a permissive license — you are welcome to study, fork, and build upon it.',
          )}
        </p>
        <p>
          ${msg(
            'SCP Foundation names, lore, and concepts are licensed under Creative Commons Attribution-ShareAlike 3.0.',
          )}
          <a
            href="https://scp-wiki.wikidot.com/"
            target="_blank"
            rel="noopener noreferrer"
            >scp-wiki.wikidot.com</a
          >
        </p>
      </div>

      <div class="info-section">
        <h4>${msg('Contact')}</h4>
        <p>
          ${msg('Questions or issues?')}
          <a
            href="${GITHUB_URL}/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${msg('Open an issue on GitHub')}
          </a>
        </p>
      </div>

      <div class="info-footer flex gap-md justify-center items-center">
        <p>
          <a href=${GITHUB_URL} target="_blank" rel="noopener noreferrer">
            ${msg('View source on GitHub')}
          </a>
        </p>

        <a
          class="bmc-link"
          href=${BMC_URL}
          target="_blank"
          rel="noopener noreferrer"
          title=${msg('Buy me a coffee')}
        >
          <img
            src="${BASE_URL}icons/bmc-button.svg"
            alt="Buy me a coffee"
            class="bmc-img"
          />
        </a>
      </div>
    `;
  }
}

export default SCPInfo;
customElements.define('scp-info', SCPInfo);
