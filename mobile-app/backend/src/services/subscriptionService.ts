const premiumUsers = new Set<string>();

export function verifyPurchase(userId: string, _receipt: string) {
  premiumUsers.add(userId);
  return { userId, status: "active", plan: "premium" };
}

export function getUserEntitlements(userId: string) {
  return {
    userId,
    premium: premiumUsers.has(userId),
    features: premiumUsers.has(userId)
      ? ["ai_summaries", "flashcards", "practice_questions", "advanced_analytics"]
      : ["basic_tasks", "scheduler"],
  };
}
