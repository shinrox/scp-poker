import { LitElement, html, css } from 'lit';

export class SCPCounter extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      transition: color 0.3s ease;
      vertical-align: middle;
    }
  `;

  static properties = {
    value: { type: Number },
    _currentValue: { type: Number, state: true },
    duration: { type: Number },
    delay: { type: Number },
  };

  constructor() {
    super();
    this.value = 0;
    this._currentValue = 0;
    this.delay = 0;
    this.duration = 400;
    this._animationFrameId = null;
  }

  update(changedProperties) {
    if (changedProperties.has('value')) {
      const oldValue = changedProperties.get('value');

      if (oldValue !== undefined && oldValue !== this.value) {
        this._animateCounter(oldValue, this.value);
      } else {
        this._currentValue = this.value;
      }
    }
    super.update(changedProperties);
  }

  _animateCounter(start, end) {
    if (this._animationFrameId) {
      cancelAnimationFrame(this._animationFrameId);
    }

    const startTime = performance.now();
    const step = currentTime => {
      const progress = Math.min(
        (currentTime - (startTime + this.delay)) / this.duration,
        1,
      );

      this._currentValue = Math.max(
        start,
        Math.floor(progress * (end - start) + start),
      );

      if (progress < 1) {
        this._animationFrameId = requestAnimationFrame(step);
      } else {
        this._currentValue = end;
        this.dispatchEvent(
          new CustomEvent('counterend', { detail: { message: 'counter end' } }),
        );
      }
    };

    this._animationFrameId = requestAnimationFrame(step);
  }

  render() {
    return html`${this._currentValue}`;
  }
}

export default SCPCounter;
customElements.define('scp-counter', SCPCounter);
