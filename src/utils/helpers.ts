export function escapeHtml(value: string): string {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getMentorLine(
  playerName: string,
  questProgress: { completed: boolean; objectives: Record<string, boolean> }
): string {
  if (questProgress.completed) {
    return `Good, ${escapeHtml(playerName)}. Your profile is ready and your inventory works. Next we begin Day 1: Network Devices.`;
  }
  if (!questProgress.objectives.enterAcademy) {
    return "Welcome. First, step into the academy hall so we can prepare your first CCNA lesson.";
  }
  if (!questProgress.objectives.speakToSenior) {
    return "I am the Senior Network Instructor. Before cables and routers, every student needs a profile and an inventory.";
  }
  if (!questProgress.objectives.openInventory) {
    return "Open your inventory. Later it will hold real networking items such as UTP Ethernet cable and console cable.";
  }
  if (!questProgress.objectives.storePurchase) {
    return "Visit the Academy Store. You have 500 Academy Credits to buy your first networking item.";
  }
  if (!questProgress.objectives.homelabPlace) {
    return "Place your purchased device in your personal Homelab. That's where your real hands-on learning begins.";
  }
  return "Your foundation is ready.";
}
