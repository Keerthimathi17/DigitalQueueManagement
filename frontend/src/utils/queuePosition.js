export const normalizeTokenStatus = (status) => {
  if (typeof status !== "string") return "";
  return status.trim().toLowerCase();
};

export const getQueuePositionDisplay = (token) => {
  if (!token) return "Unavailable";

  const status = normalizeTokenStatus(token.status);

  if (status === "serving") return "Currently Serving";
  if (status === "completed") return "Completed";
  if (status === "cancelled") return "Cancelled";
  if (status !== "waiting") {
    return "Unavailable";
  }

  if (Number.isFinite(token.queuePosition) && token.queuePosition > 0) {
    return token.queuePosition;
  }
  if (Number.isFinite(token.activeTokensAhead) && token.activeTokensAhead >= 0) {
    return token.activeTokensAhead + 1;
  }
  return "Unavailable";
};
