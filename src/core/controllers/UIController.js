export class UIController {
  constructor({ ui, notify }) {
    this.ui = ui;
    this.notify = notify;
  }

  toggleSound() {
    this.ui.soundEnabled = !this.ui.soundEnabled;
    this.notify();
  }

  toggleAnimations() {
    this.ui.animationsEnabled = !this.ui.animationsEnabled;
    this.notify();
  }

  setTheme(theme) {
    this.ui.theme = theme;
    this.notify();
  }

  setLocale(locale) {
    this.ui.locale = locale;
    this.notify();
  }

  showModal({ modal, tab }) {
    this.ui.activeModal = modal;
    this.ui.activeModalTab = tab;
    this.notify();
  }

  showModalContent({ tab }) {
    this.ui.activeModalTab = tab;
    this.notify();
  }

  hideModal() {
    this.ui.activeModal = null;
    this.notify();
  }

  addNotification(message, type = 'info') {
    this.ui.notifications.push({
      id: Date.now(),
      message,
      type,
      timestamp: new Date(),
    });
    setTimeout(() => {
      this.ui.notifications.shift();
      this.notify();
    }, 5000);
    this.notify();
  }
}
