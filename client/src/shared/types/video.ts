export interface VideoData {
  id: number;
  videoTitle: string;
  duration: number;
  updatedDate: Date;
  watchedTime?: number;
}

export interface VideoListData {
  contentsId?: number;
  contentsTitle?: string;
  videos?: VideoData[];
  completedVideos?: number;
  totalVideos?: number;
}
