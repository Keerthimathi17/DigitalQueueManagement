export const getQueuePositionDisplay = (token) => {
  if (!token) return "Unavailable";

  if (token.status === "Serving") return "Currently Serving";
  if (["Completed", "Cancelled"].includes(token.status)) {
    return token.status;
  }
  if (token.status !== "Waiting") return "Unavailable";

  if (Number.isFinite(token.queuePosition) && token.queuePosition > 0) {
    return token.queuePosition;
  }
  if (Number.isFinite(token.activeTokensAhead) && token.activeTokensAhead >= 0) {
    return token.activeTokensAhead + 1;
  }
  return "Unavailable";
};
