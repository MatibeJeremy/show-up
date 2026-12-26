// Runs on your server: node send-web-push.mjs reminder | leaderboard
// Without SEND=1 it only prints the message.

// TODO: replace these two with your database queries
async function getLeaderboard() {
  return [
    { name: "Amina", steps: 48200 },
    { name: "Brian", steps: 45100 },
  ];
}
async function getSubscriptions() {
  return []; // the objects your API saved
}

async function buildMessage(type) {
  if (type === "reminder") {
    return { title: "Time to move 💪", body: "A 10-minute session counts." };
  }
  if (type !== "leaderboard") throw new Error("Use reminder or leaderboard");
  const [first, second] = (await getLeaderboard()).sort(
    (a, b) => b.steps - a.steps,
  );
  if (!first) return null;
  const gap = second
    ? ` ${second.name} is ${(first.steps - second.steps).toLocaleString("en-US")} steps behind.`
    : "";
  return {
    title: `🏆 ${first.name} is on top`,
    body: `${first.steps.toLocaleString("en-US")} steps so far.${gap}`,
  };
}

const message = await buildMessage(process.argv[2]);
console.log(message);

if (message && process.env.SEND === "1") {
  const lib = await import("web-push");
  const webpush = lib.default ?? lib;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT, // e.g. mailto:you@example.com
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
  );
  for (const subscription of await getSubscriptions()) {
    try {
      await webpush.sendNotification(subscription, JSON.stringify(message));
    } catch (error) {
      // 404 or 410 means it has expired: delete it from your database
      console.warn(error.statusCode, subscription.endpoint);
    }
  }
}
