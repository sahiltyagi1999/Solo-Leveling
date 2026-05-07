export const calcCalories = (metValue, weightKg = 70, durationMinutes = 3) =>
  Math.round(metValue * weightKg * (durationMinutes / 60));

export const formatCalories = (cal) => {
  if (cal >= 1000) return `${(cal / 1000).toFixed(1)}k`;
  return cal.toString();
};
