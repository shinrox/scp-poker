import { LitElement, html, css } from 'lit';

export class SCPCounter extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      transition: color 0.3s ease;
    }
  `;

  static properties = {
    value: { type: Number },
    _currentValue: { type: Number, state: true },
    duration: { type: Number },
  };

  constructor() {
    super();
    this.value = 0;
    this._currentValue = 0;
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
      const progress = Math.min((currentTime - startTime) / this.duration, 1);
      this._currentValue = Math.floor(progress * (end - start) + start);

      if (progress < 1) {
        this._animationFrameId = requestAnimationFrame(step);
      } else {
        this._currentValue = end;
      }
    };

    this._animationFrameId = requestAnimationFrame(step);
  }

  render() {
    return html`${this._currentValue}`;
  }
}

export default SCPCounter;
