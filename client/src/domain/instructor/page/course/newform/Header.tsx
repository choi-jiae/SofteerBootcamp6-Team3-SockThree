import RotatedCheckIcon from "@/assets/icons/default/rotated-check.svg?react";
import ProgressBar from "@/shared/components/ProgressBar.tsx";
import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import { motion } from "framer-motion";
import { useNavigate } from "react-router";
import Logo from "@/assets/logo/logo.svg?react";

const Header = () => {
  const navigate = useNavigate();
  const { state, steps } = useFormStep();
  const currentIndex = state.activeStepIdx;
  const totalSteps = steps.length;
  const isAlmostDone =
    (currentIndex / totalSteps) * 100 >= 70 && currentIndex < totalSteps;
  const isDone = currentIndex === totalSteps;
  return (
    <header className="sticky top-0 z-20 flex items-center gap-[2rem] bg-bg px-[4rem] py-[4rem]">
      <Logo
        className="h-[3rem] w-[6.8125rem] cursor-pointer"
        onClick={() => navigate("/")}
      />
      <h1 className="typo-title-0">강좌 만들기</h1>
      <RotatedCheckIcon />
      <div className="flex items-center gap-[0.2rem]">
        <ProgressBar
          current={currentIndex}
          max={totalSteps}
          type="createRatio"
          size="lg"
        />
        <div className="typo-title-5 text-gray-700">단계</div>
      </div>

      {isAlmostDone && (
        <motion.div
          className="flex h-fit items-center gap-2.5 rounded-full bg-gradient-to-r from-[#A0EACF] to-[#7DA7F9] px-2 py-2"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0066FF]">
            !
          </span>
          <span className="typo-label-3 text-white">
            강좌 개설까지 거의 다 왔어요
          </span>
        </motion.div>
      )}
      {isDone && (
        <motion.div
          className="flex h-fit items-center gap-2.5 rounded-full bg-gradient-to-r from-[#A0EACF] to-[#7DA7F9] px-2 py-2"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0066FF]">
            ✓
          </span>
          <span className="typo-label-3 text-white">강좌 개설 준비 완료</span>
        </motion.div>
      )}
    </header>
  );
};

export default Header;
