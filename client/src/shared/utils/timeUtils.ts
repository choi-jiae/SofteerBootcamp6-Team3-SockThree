export const formatSecondsToMMSS = (
  seconds: number,
  isSimpleType: boolean = true
) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (isSimpleType) {
    return `${m}:${s.toString().padStart(2, "0")}`;
  } else {
    return `${m}분 ${s}초`;
  }
};
