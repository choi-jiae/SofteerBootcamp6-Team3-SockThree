import { useParams } from "react-router";

export const useNumberParams = (
  keys: string[]
): Record<string, number | undefined> => {
  const params = useParams();

  if (!Array.isArray(keys)) {
    throw new Error("Keys must be an array of strings");
  }
  if (keys.length === 0) {
    return {};
  }

  const result = keys.reduce<Record<string, number | undefined>>((acc, key) => {
    const value = params[key];
    const num = value !== undefined ? Number(value) : undefined;
    acc[key] = !isNaN(num!) ? num : undefined;
    return acc;
  }, {});

  return result;
};
