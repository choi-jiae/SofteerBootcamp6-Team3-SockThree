import { useRef } from "react";

const useModal = () => {
  const modalRef = useRef<HTMLDialogElement>(null);

  const openModal = () => {
    modalRef.current?.showModal();
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    modalRef.current?.close();
    document.body.style.overflow = "";
  };

  return {
    modalRef,
    openModal,
    closeModal,
  };
};

export default useModal;
