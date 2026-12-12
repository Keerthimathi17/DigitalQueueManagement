export const formatWaitingTime = (minutes) => {
  if (minutes === null || minutes === undefined || !Number.isFinite(minutes)) {
    return "Unavailable";
  }
  if (minutes < 1) return "Less than 1 minute";
  if (minutes === 60) return "1 hour";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  const hourLabel = hours === 1 ? "hour" : "hours";
  const minuteLabel = remainingMinutes === 1 ? "minute" : "minutes";

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours} ${hourLabel} ${remainingMinutes} ${minuteLabel}`;
  }
  if (hours > 0) return `${hours} ${hourLabel}`;
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
};
