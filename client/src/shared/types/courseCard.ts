export interface Course {
  courseId: number;
  imageUrl: string;
  teacherName: string;
  title: string;
  days: string[];
  startDate?: string;
  endDate?: string;
  isEnded?: boolean;
}

export interface CourseWithProgress extends Course {
  currentVideo?: number;
  maxVideo?: number;
}

export interface CourseWithDetail extends Course {
  rating: number;
  reviews: number;
  price: number;
  isHeartButton?: boolean;
  isHearted?: boolean;
}
