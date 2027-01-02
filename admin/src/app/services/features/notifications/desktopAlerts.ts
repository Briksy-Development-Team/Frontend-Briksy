import type { PlatformNotification } from "./notifications.types";

const STORAGE_KEY = "briksy-desktop-alerts";
const MAX_AT_ONCE = 3;

export const desktopAlertsSupported = (): boolean => "Notification" in window;

export const desktopAlertsOn = (): boolean =>
  desktopAlertsSupported() && Notification.permission === "granted" && localStorage.getItem(STORAGE_KEY) === "on";

export const turnOffDesktopAlerts = (): void => localStorage.removeItem(STORAGE_KEY);

/** Asks the browser for permission. Returns false when the person or browser says no. */
export const turnOnDesktopAlerts = async (): Promise<boolean> => {
  if (!desktopAlertsSupported() || (await Notification.requestPermission()) !== "granted") return false;
  localStorage.setItem(STORAGE_KEY, "on");
  return true;
};

export const showDesktopAlerts = (items: PlatformNotification[], open: (item: PlatformNotification) => void): void => {
  if (!desktopAlertsOn()) return;
  items.slice(0, MAX_AT_ONCE).forEach((item) => {
    try {
      // The tag stops several open tabs from each showing the same alert.
      const alert = new Notification(item.title, { body: item.message, tag: item.id });
      alert.onclick = () => {
        window.focus();
        open(item);
        alert.close();
      };
    } catch {
      // Some mobile browsers only allow alerts from a service worker.
    }
  });
};
