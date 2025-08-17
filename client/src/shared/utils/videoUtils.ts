 // 영상 길이 가져오는 함수
export const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.preload = "metadata";

      const cleanup = () => {
        URL.revokeObjectURL(url);
        video.src = "";
      };

      video.onloadedmetadata = () => {
        const seconds = video.duration;
        cleanup();
        resolve(seconds);
      };

      video.onerror = () => {
        cleanup();
        reject(new Error("영상 메타데이터를 불러올 수 없어요."));
      };

      video.src = url;
    });
  };