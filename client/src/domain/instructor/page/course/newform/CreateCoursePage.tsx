import { FormProvider } from "@/domain/instructor/context/FormContext.tsx";
import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import Header from "@/domain/instructor/page/course/newform/Header.tsx";
import SideBar from "@/domain/instructor/page/course/newform/SideBar.tsx";
import DurationStep from "@/domain/instructor/page/course/newform/step/DurationStep.tsx";
import CategoryStep from "@/domain/instructor/page/course/newform/step/CategoryStep.tsx";
import SubCategoryStep from "@/domain/instructor/page/course/newform/step/SubCategoryStep.tsx";
import LevelStep from "@/domain/instructor/page/course/newform/step/LevelStep.tsx";
import MaxHeadCountStep from "@/domain/instructor/page/course/newform/step/MaxHeadCountStep.tsx";
import UploadTimesStep from "@/domain/instructor/page/course/newform/step/UploadTimesStep.tsx";
import FeeStep from "@/domain/instructor/page/course/newform/step/FeeStep.tsx";
import InfoStep from "@/domain/instructor/page/course/newform/step/InfoStep.tsx";
import ImageUploadStep from "@/domain/instructor/page/course/newform/step/ImageUploadStep.tsx";
import { useCategories } from "@/shared/api/category.ts";
import { useEffect } from "react";
import { Element, scroller } from "react-scroll";

const CreateCoursePage = () => {
  const { data } = useCategories();
  console.log(data);

  return (
    <FormProvider>
      <Header />
      <main className="mx-auto flex max-w-[1380px] flex-1 gap-[2rem]">
        <div className="scroll-snap-y none scrollbar-hide h-[calc(100vh-210px)] w-full snap-mandatory overflow-y-auto scroll-smooth pb-[300px]">
          <StepsOutlet />
        </div>
        <SideBar />
      </main>
    </FormProvider>
  );
};

export default CreateCoursePage;

const StepsOutlet = () => {
  const { state } = useFormStep();
  const idx = state.activeStepIdx;

  const CONTAINER_ID = "steps-container";

  useAnchoredStepScroll({
    activeIndex: idx,
    containerId: CONTAINER_ID,
    anchorPx: 210, // 원하는 고정 위치 px
  });

  return (
    <div
      id="steps-container"
      className="scrollbar-hide h-[calc(100vh-210px)] w-full overflow-y-auto pb-[300px]"
    >
      <div className="flex flex-col gap-[1rem]">
        {idx >= 0 && (
          <Element name="step-0" id="step-0" className="snap-start">
            <CategoryStep />
          </Element>
        )}
        {idx >= 1 && <SubCategoryStep />}
        {idx >= 2 && (
          <Element name="step-2" id="step-2" className="snap-start">
            <LevelStep />
          </Element>
        )}
        {idx >= 3 && (
          <Element name="step-3" id="step-3" className="snap-start">
            <DurationStep />
          </Element>
        )}
        {idx >= 4 && (
          <Element name="step-4" id="step-4" className="snap-start">
            <MaxHeadCountStep />
          </Element>
        )}
        {idx >= 5 && (
          <Element name="step-5" id="step-5" className="snap-start">
            <UploadTimesStep />
          </Element>
        )}
        {idx >= 6 && (
          <Element name="step-6" id="step-6" className="snap-start">
            <FeeStep />
          </Element>
        )}
        {idx >= 7 && (
          <Element name="step-7" id="step-7" className="snap-start">
            <InfoStep />
          </Element>
        )}
        {idx >= 8 && (
          <Element name="step-8" id="step-8" className="snap-start">
            <ImageUploadStep />
          </Element>
        )}
      </div>
    </div>
  );
};

type Opts = {
  activeIndex: number;
  containerId: string;
  anchorPx?: number; // 컨테이너 상단에서 떨어질 고정 위치
  smooth?: boolean;
};

function getEffectiveOffset(container: HTMLElement | null, anchorPx: number) {
  if (!container) return -anchorPx;
  const cs = getComputedStyle(container);
  const paddingTop = parseFloat(cs.paddingTop) || 0;
  const borderTop = parseFloat(cs.borderTopWidth) || 0;
  // react-scroll offset은 "위로 끌어올릴 값" → 음수
  return -(anchorPx + paddingTop + borderTop);
}

export function useAnchoredStepScroll({
  activeIndex,
  containerId,
  anchorPx = 210,
  smooth = true,
}: Opts) {
  const scrollToActive = () => {
    const container = document.getElementById(containerId);
    const offset = getEffectiveOffset(container, anchorPx);

    scroller.scrollTo(`step-${activeIndex}`, {
      containerId,
      duration: smooth ? 350 : 0,
      smooth,
      offset,
    });
  };

  // 활성 스텝이 바뀔 때마다 앵커 보정
  useEffect(() => {
    // 레이아웃 확정 지연 대비 2-RAF
    let id = requestAnimationFrame(() => {
      scrollToActive();
      id = requestAnimationFrame(scrollToActive);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  // "다음 요소가 생성될 때마다 조금씩 스크롤" → 활성 스텝(섹션) 크기 변화 감지 시 재보정
  useEffect(() => {
    const container = document.getElementById(containerId);
    const activeEl = document.getElementById(`step-${activeIndex}`);
    if (!container || !activeEl) return;

    const ro = new ResizeObserver(() => {
      // 동적 콘텐츠(이미지/아코디언)로 높이 변하면 앵커 유지
      scrollToActive();
    });
    ro.observe(activeEl);
    // 컨테이너 자체 높이 변화(새 섹션 추가)에 대해서도 한번 더 보정
    const roContainer = new ResizeObserver(scrollToActive);
    roContainer.observe(container);

    return () => {
      ro.disconnect();
      roContainer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, containerId, anchorPx]);
}
