import { useState } from "react";
import { X } from "lucide-react";

const useModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: "",
    body: "",
    onConfirm: null,
  });

  const openModal = (title, body, onConfirm = null) => {
    setModalContent({ title, body, onConfirm });
    setIsOpen(true);
  };

  const closeModal = () => setIsOpen(false);

  const Modal = () =>
    isOpen ? (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-md transition-opacity duration-300">
        <div className="bg-white/20 border border-white/30 shadow-xl backdrop-blur-lg p-8 rounded-2xl w-full max-w-md relative transform scale-95 transition-transform duration-300 hover:scale-100">
          {/* ✅ Close Button (Lucide X Icon) */}
          <button
            className="absolute top-4 right-4 text-gray-300 hover:text-white transition"
            onClick={closeModal}
          >
            <X size={24} />
          </button>

          {/* ✅ Title with Web3 Typography */}
          <h2 className="text-2xl font-bold text-white tracking-wide text-center mb-4">
            {modalContent.title}
          </h2>

          {/* ✅ Encouragement Message Styled */}
          <p className="text-lg text-white text-center font-medium bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            {modalContent.body}
          </p>

          {/* ✅ Action Buttons (if needed) */}
          {modalContent.onConfirm ? (
            <div className="flex justify-center space-x-4 mt-6">
              <button
                className="px-4 py-2 text-white bg-gray-700 rounded-lg hover:bg-gray-600 transition"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition"
                onClick={() => {
                  modalContent.onConfirm();
                  closeModal();
                }}
              >
                Confirm
              </button>
            </div>
          ) : null}
        </div>
      </div>
    ) : null;

  return { Modal, openModal, closeModal };
};

export default useModal;
