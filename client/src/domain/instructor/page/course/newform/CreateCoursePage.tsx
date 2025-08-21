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

  return (
    <div className="flex flex-col gap-[1rem]">
      {idx >= 0 && <CategoryStep />}
      {idx >= 1 && <SubCategoryStep />}
      {idx >= 2 && <LevelStep />}
      {idx >= 3 && <DurationStep />}
      {idx >= 4 && <MaxHeadCountStep />}
      {idx >= 5 && <UploadTimesStep />}
      {idx >= 6 && <FeeStep />}
      {idx >= 7 && <InfoStep />}
      {idx >= 8 && <ImageUploadStep />}
    </div>
  );
};
