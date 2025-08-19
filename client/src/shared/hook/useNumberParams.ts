import { useParams } from "react-router";

export const useNumberParams = <T extends string>(
  key: T
): number | undefined => {
  const params = useParams<Record<string, string | undefined>>();
  return params[key] ? Number(params[key]) : undefined;
};
