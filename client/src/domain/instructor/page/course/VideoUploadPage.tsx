import UploadVideoModal from "@/domain/instructor/component/video/UploadVideoModal";
import VideoList from "@/domain/instructor/component/video/VideoList";
import Button from "@/shared/components/Button";
import useModal from "@/shared/hook/useModal";

import { useState } from "react";
import { useParams } from "react-router";
import { useLectureCurriculum } from "@/shared/api/lectures";

const VideoUploadPage = () => {
  const { modalRef, openModal, closeModal } = useModal();
  const params = useParams();
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(
    null
  );

  const { chapters } = useCurriculumData(Number(params.courseId));

  const handleCreateClick = () => {
    setSelectedChapterId(null);
    openModal();
  };

  const handleEditClick = (videoListId: number) => {
    setSelectedChapterId(videoListId);
    openModal();
  };

  const handleCloseClick = () => {
    setSelectedChapterId(null);
    closeModal();
  };

  const getSelectedTitle = (selectedChapterId: number | null) => {
    if (selectedChapterId === null) {
      return "";
    }

    const selectedVideoList = chapters.find(
      (item) => item.chapterId === selectedChapterId
    );
    return selectedVideoList?.chapterTitle || "";
  };

  // const videoListData = [
  //   {
  //     chapterId: 2,
  //     chapterTitle: "강의 목차 1",
  //     videos: [
  //       {
  //         id: 1,
  //         videoTitle: "비디오 1",
  //         duration: 120,
  //         uploadDate: new Date(),
  //         releaseDate: new Date(),
  //         isUploading: true,
  //         uploadProgress: 75,
  //       },
  //       {
  //         id: 2,
  //         videoTitle: "비디오 2",
  //         duration: 150,
  //         uploadDate: new Date(),
  //         releaseDate: new Date(),
  //         isUploading: false,
  //         uploadProgress: 100,
  //       },
  //     ],
  //   },
  // ];

  return (
    <>
      {/* 모달 */}
      <UploadVideoModal
        ref={modalRef}
        onClose={handleCloseClick}
        title={getSelectedTitle(selectedChapterId)}
        chapterId={selectedChapterId}
        lectureId={Number(params.courseId)}
      />
      <div className="flex flex-col items-end gap-5">
        <Button variant="outline" size="sm" onClick={handleCreateClick}>
          강의 목차 생성하기
        </Button>
        {chapters.map((videoList) => (
          <VideoList
            key={videoList.chapterId}
            chapterId={videoList.chapterId}
            chapterTitle={videoList.chapterTitle}
            videos={videoList.videos}
            onEditClick={() => handleEditClick(videoList.chapterId)}
          />
        ))}
      </div>
    </>
  );
};
export interface ChapterResponse {
  chapterId: number;
  chapterName: string;
  chapterVideoCount: number;
  videos: VideoResponse[];
}
export interface VideoResponse {
  videoId: number;
  videoName: string;
  videoDuration: number;
  videoUpdateDate: string;
  videoPublicationDate: string;
  streamable: boolean;
  isVideoOpened?: boolean;
}

const toVideoListVM = (chapter: ChapterResponse) => ({
  chapterId: chapter.chapterId,
  chapterTitle: chapter.chapterName,
  videos: chapter.videos.map((video: VideoResponse) => ({
    id: video.videoId,
    videoTitle: video.videoName,
    duration: video.videoDuration,
    uploadDate: new Date(video.videoUpdateDate),
    releaseDate: new Date(video.videoPublicationDate),
    isUploading: false, // init state
    uploadProgress: 0, // init state
  })),
});

const useCurriculumData = (lectureId: number) => {
  const { data: curriculumData, isLoading } = useLectureCurriculum(lectureId);

  return {
    lectureId: curriculumData?.lectureId || 0,
    lectureVideoCount: curriculumData?.lectureVideoCount || 0,
    chapters:
      curriculumData?.chapters.map((chapter: ChapterResponse) =>
        toVideoListVM(chapter)
      ) || [],
    isLoading,
  };
};

export default VideoUploadPage;
