
export function getReadingTime(content = "") {
  const words = content.trim().split(/\s+/).filter(Boolean).length;

  const minutes = Math.max(1, Math.ceil(words / 200));

  return {
    words,
    minutes,
  };
}
