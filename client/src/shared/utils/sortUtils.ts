import { ORDER_OF_WEEK } from "@/shared/contstant/orderofWeek.ts";

export const getOrderedUploadTimes = (
  uploadTimes?: { dayOfWeek: string; scheduledAt: string }[]
) => {
  return uploadTimes
    ? [...uploadTimes]
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
        .sort(
          (a, b) =>
            ORDER_OF_WEEK.indexOf(a.dayOfWeek) -
            ORDER_OF_WEEK.indexOf(b.dayOfWeek)
        )
    : [];
};
