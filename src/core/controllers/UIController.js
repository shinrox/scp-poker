export class UIController {
  constructor({ state, notify }) {
    this.state = state;
    this.notify = notify;
  }

  toggleSound() {
    this.state.ui.soundEnabled = !this.state.ui.soundEnabled;
    this.notify();
  }

  toggleAnimations() {
    this.state.ui.animationsEnabled =
      !this.state.ui.animationsEnabled;
    this.notify();
  }

  setTheme(theme) {
    this.state.ui.theme = theme;
    this.notify();
  }

  setLocale(locale) {
    this.state.ui.locale = locale;
    this.notify();
  }

  showModal({ modal, tab }) {
    this.state.ui.activeModal = modal;
    this.state.ui.activeModalTab = tab;
    this.notify();
  }

  showModalContent({ tab }) {
    this.state.ui.activeModalTab = tab;
    this.notify();
  }

  hideModal() {
    this.state.ui.activeModal = null;
    this.notify();
  }

  addNotification(message, type = 'info') {
    this.state.ui.notifications.push({
      id: Date.now(),
      message,
      type,
      timestamp: new Date(),
    });
    setTimeout(() => {
      this.state.ui.notifications.shift();
      this.notify();
    }, 5000);
    this.notify();
  }
}
