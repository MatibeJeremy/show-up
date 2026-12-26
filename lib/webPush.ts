const PUBLIC_KEY = process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY;
const SUBSCRIBE_URL = process.env.EXPO_PUBLIC_SUBSCRIBE_URL; 

/** Call from a button press: browsers may block prompts nobody asked for. */
export async function enableWebPush() {
  if (
    typeof window === "undefined" ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    return "unsupported" as const;
  }
  if (!PUBLIC_KEY || !SUBSCRIBE_URL)
    throw new Error("Push settings are missing");

  if ((await Notification.requestPermission()) !== "granted") {
    return "denied" as const;
  }

  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: PUBLIC_KEY,
    }));

  const response = await fetch(SUBSCRIBE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(subscription),
  });
  if (!response.ok) throw new Error("Couldn't save the subscription");
  return "enabled" as const;
}
