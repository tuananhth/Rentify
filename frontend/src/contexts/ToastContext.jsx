import { createContext, useRef, useState } from "react";

const ToastContext = createContext();

const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(false);
  const [toastKey, setToastKey] = useState(0);
  const [option, setOption] = useState({
    message: "",
    type: "",
  });
  const timerRef = useRef(null);

  const handleClose = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setToast(false);
  };

  const handleShowToast = (message = "", type = "success") => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setOption({
      message,
      type, // success || error
    });
    setToastKey((prev) => prev + 1);
    setToast(true);
    timerRef.current = setTimeout(() => setToast(false), 3000);
  };

  const isSuccess = option.type === "success";

  return (
    <ToastContext.Provider value={{ handleShowToast }}>
      {children}
      {toast && (
        <div
          key={toastKey}
          className="fixed right-5 bottom-5 z-50 w-72 overflow-hidden rounded-md border border-slate-200 bg-white shadow-lg sm:w-80"
        >
          <div className="relative flex items-center gap-3 px-4 py-3.5 pr-8">
            <span
              className={`flex size-5 shrink-0 items-center justify-center rounded-full text-white ${
                isSuccess ? "bg-emerald-500" : "bg-red-500"
              }`}
            >
              {isSuccess ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              )}
            </span>

            <p className="text-sm font-normal text-slate-700">{option.message}</p>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng thông báo"
              className="absolute top-2 right-2 cursor-pointer rounded p-0.5 text-slate-400 transition-colors hover:text-slate-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="h-1 w-full bg-slate-100">
            <div
              className={`animate-toast-progress h-full ${
                isSuccess ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export { ToastContext, ToastProvider };