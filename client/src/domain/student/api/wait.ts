import { createApi } from "@/shared/api/core/createApi";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const waitApi = createApi("/wait");

const waitOccupy = (lectureId: number) => {
  return waitApi.post<void, void>(`/heartbeat/occupy`, undefined, {
    key: `GET:/lectures/${lectureId}`,
  });
};

export const useWaitOccupy = (lectureId: number, refreshTime: number) => {
  return useQuery({
    queryKey: ["waitOccupy", lectureId],
    queryFn: () => waitOccupy(lectureId),
    enabled: !!lectureId,
    refetchInterval: refreshTime,
    refetchIntervalInBackground: true,
    staleTime: 0,
  });
};
