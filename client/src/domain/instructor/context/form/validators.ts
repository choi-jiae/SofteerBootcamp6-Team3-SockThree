import type {
  CourseFormData,
  FormErrors,
} from "@/domain/instructor/types/form.ts";
import { isEmpty } from "@/domain/instructor/context/form/guards.ts";

export const Validators = {
  CATEGORY: (d: CourseFormData): FormErrors => {
    const e: FormErrors = {};
    if (isEmpty(d.category)) e["category"] = "대분류를 선택하세요.";
    return e;
  },
  SUB_CATEGORY: (d: CourseFormData): FormErrors => {
    const e: FormErrors = {};
    if (isEmpty(d.subCategory)) e["subCategory"] = "소분류를 선택하세요.";
    return e;
  },
  LEVEL: (d: CourseFormData): FormErrors => {
    const e: FormErrors = {};
    if (isEmpty(d.level)) e["level"] = "난이도를 선택하세요.";
    return e;
  },

  DURATION: (d: { startDate?: Date; endDate?: Date }) => {
    const at0 = (d: Date) =>
      new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const e: FormErrors = {};
    const today = at0(new Date());
    const { startDate, endDate } = d;

    if (!startDate) e.startDate = "시작일을 선택하세요.";
    if (!endDate) e.endDate = "종료일을 선택하세요.";

    if (startDate && +at0(startDate) < +today) {
      e.startDate = "시작일은 오늘 이후(오늘 포함)만 가능합니다.";
    }
    if (startDate && endDate && +at0(endDate) < +at0(startDate)) {
      e.endDate = "종료일은 시작일과 같거나 이후여야 합니다.";
    }
    return e;
  },
  // 최대 인원수는 양수여야 함
  MAX_HEAD_COUNT: (d: CourseFormData): FormErrors => {
    const e: FormErrors = {};
    if (d.maxHeadCount == null || d.maxHeadCount <= 0)
      e["maxHeadCount"] = "최대 인원수를 입력하세요.";
    return e;
  },
  UPLOAD_TIMES: (d: CourseFormData): FormErrors => {
    const e: FormErrors = {};
    if (d.uploadTimes == null || d.uploadTimes.length < 0)
      e["uploadTimes"] = "업로드 횟수를 입력하세요.";
    return e;
  },
  PRICE: (d: CourseFormData): FormErrors => {
    const e: FormErrors = {};
    if (d.price == null || d.price < 0) e["price"] = "가격을 입력하세요.";
    return e;
  },
  INFORMATION: (d: CourseFormData): FormErrors => {
    const e: FormErrors = {};
    const missing: string[] = [];

    if (isEmpty(d.name)) {
      missing.push("강좌 제목");
      e["name"] = "강좌명을 입력하세요.";
    }
    if (isEmpty(d.introduction)) {
      missing.push("간단한 소개");
      e["introduction"] = "소개글을 입력하세요.";
    }
    if (isEmpty(d.description)) {
      missing.push("상세 설명");
      e["description"] = "상세 설명을 입력하세요.";
    }

    // 종합 메시지 생성
    if (missing.length === 3) {
      e["_summary"] = "강좌 제목과 설명을 입력해주세요.";
    } else if (missing.length > 0) {
      e["_summary"] = missing.join(" · ") + "을(를) 입력해주세요.";
    }

    return e;
  },
  IMAGE_URL: (d: CourseFormData): FormErrors => {
    const e: FormErrors = {};
    if (isEmpty(d.imageUrl)) e["imageUrl"] = "이미지를 업로드하세요.";
    return e;
  },
};
