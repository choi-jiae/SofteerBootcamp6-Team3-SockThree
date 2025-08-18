const CohortBadge = ({ cohort }: { cohort?: number }) => {
  return (
    <span className="flex w-fit items-center rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 px-[1rem] py-[0.5rem] text-white">
      {cohort === 1 || cohort === undefined ? "신규" : `${cohort}기`}
    </span>
  );
};

export default CohortBadge;
