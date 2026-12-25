import { createContext, useCallback } from "react";
import { Toaster, toast } from "sonner";
import { Check, AlertTriangle, Info, X, Bell } from "lucide-react";

const ToastContext = createContext();

const TOAST_STYLES = {
  success: {
    icon: Check,
    label: "Thành công",
    badge: "bg-rent-primary text-white",
    border: "border-rent-primary/25",
    labelColor: "text-rent-primary",
  },
  error: {
    icon: X,
    label: "Có lỗi xảy ra",
    badge: "bg-rent-error text-white",
    border: "border-rent-error/25",
    labelColor: "text-rent-error",
  },
  warning: {
    icon: AlertTriangle,
    label: "Lưu ý",
    badge: "bg-rent-warning text-white",
    border: "border-rent-warning/30",
    labelColor: "text-amber-600",
  },
  info: {
    icon: Info,
    label: "Thông báo",
    badge: "bg-rent-primary text-white",
    border: "border-rent-primary/25",
    labelColor: "text-rent-primary",
  },
  default: {
    icon: Bell,
    label: "Thông báo",
    badge: "bg-rent-primary text-white",
    border: "border-rent-primary/25",
    labelColor: "text-rent-primary",
  },
};

const CustomToast = ({ id, message, type = "success", title, avatarText }) => {
  const style = TOAST_STYLES[type] || TOAST_STYLES.default;
  const Icon = style.icon;

  return (
    <div className="pointer-events-auto w-full bg-white p-1.5 shadow-[0_12px_32px_rgba(0,69,168,0.12),0_2px_8px_rgba(15,23,42,0.06)] sm:w-[340px]">
      <div
        className={`relative flex items-center gap-3.5 rounded-xl border border-dashed px-4 py-3 ${style.border}`}
      >
        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-full shadow-xs ${style.badge}`}
        >
          {avatarText ? (
            <span className="text-lg font-extrabold leading-none">
              {avatarText}
            </span>
          ) : (
            <Icon className="size-5 stroke-[2.5]" />
          )}
        </div>

        <div className="min-w-0 flex-1 pr-5 text-[13px] leading-snug text-rent-text">
          {title !== false && (
            <p className={`text-xs font-semibold ${style.labelColor}`}>
              {title || style.label}
            </p>
          )}
          <div className="mt-0.5 break-words font-medium text-rent-text">
            {message}
          </div>
        </div>

        <button
          type="button"
          onClick={() => toast.dismiss(id)}
          aria-label="Đóng thông báo"
          className="absolute right-2.5 top-2.5 rounded-full p-1 text-rent-muted transition-colors hover:bg-rent-primary-light hover:text-rent-primary"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
};

const ToastProvider = ({ children }) => {
  const handleShowToast = useCallback(
    (message = "", type = "success", options = {}) => {
      const { title, avatarText, duration = 3500 } = options;

      toast.custom(
        (id) => (
          <CustomToast
            id={id}
            message={message}
            type={type}
            title={title}
            avatarText={avatarText}
          />
        ),
        { duration }
      );
    },
    []
  );

  return (
    <ToastContext.Provider value={{ handleShowToast }}>
      {children}
      <Toaster
        position="bottom-right"
        mobileOffset={{ bottom: 0, left: 0, right: 0 }}
        visibleToasts={4}
        gap={10}
        toastOptions={{
          unstyled: true,
          className: "w-full sm:w-auto",
        }}
      />
    </ToastContext.Provider>
  );
};

export { ToastContext, ToastProvider };
