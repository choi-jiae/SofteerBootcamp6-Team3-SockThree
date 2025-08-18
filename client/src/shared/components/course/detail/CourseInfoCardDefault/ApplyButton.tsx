import React from "react";
import Button from "@/shared/components/Button";
import { calculateDDay, isAfterDay } from "@/shared/utils/dateUtils";

type ButtonStatus = "attending" | "recruiting" | "closed";

interface ApplyButtonProps {
  isEnrolled?: boolean;
  endDate?: string | Date; // ISO string 또는 Date
  onClick: () => void;
}

const ApplyButton = ({ isEnrolled, endDate, onClick }: ApplyButtonProps) => {
  const { status, disabled, label } = React.useMemo(
    () => getLectureButtonState({ isEnrolled, endDate }),
    [isEnrolled, endDate]
  );
  return (
    <Button
      variant="default"
      size="md"
      className="typo-body-4 w-full"
      disabled={disabled}
      aria-disabled={disabled}
      onClick={onClick}
      data-status={status}
    >
      {label}
    </Button>
  );
};

export default ApplyButton;

const getLectureButtonState = ({
  isEnrolled = false,
  endDate,
}: {
  isEnrolled?: boolean;
  endDate?: string | Date;
}): { status: ButtonStatus; disabled: boolean; label: string } => {
  const afterToday = isAfterDay(endDate); // endDate > today ?

  if (isEnrolled) {
    const ended = !afterToday; // 오늘 이후가 아니면 종료
    if (ended) {
      return {
        status: "closed",
        disabled: true,
        label: "수강이 종료되었습니다",
      };
    }
    return {
      status: "attending",
      disabled: false,
      label: `강좌 종료 D-${calculateDDay(endDate)}일`,
    };
  }

  if (afterToday) {
    return {
      status: "recruiting",
      disabled: false,
      label: "강좌 신청하기",
    };
  }

  return {
    status: "closed",
    disabled: true,
    label: "신청이 종료됐어요",
  };
};
