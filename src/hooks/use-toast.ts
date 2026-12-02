import { toast, type ExternalToast } from "sonner";

export type ToastOptions = ExternalToast;

const successStyle: ToastOptions["style"] = {
  backgroundColor: "#003f7d",
  borderColor: "#002d5b",
  color: "#f8fafc",
};

const errorStyle: ToastOptions["style"] = {
  backgroundColor: "#dc2626",
  borderColor: "#b91c1c",
  color: "#f8fafc",
};

const warningStyle: ToastOptions["style"] = {
  backgroundColor: "#f59e0b",
  borderColor: "#d97706",
  color: "#0f172a",
};

const infoStyle: ToastOptions["style"] = {
  backgroundColor: "#0f172a",
  borderColor: "#334155",
  color: "#f8fafc",
};

export function useToast() {
  return {
    success: (message: string, options?: Omit<ToastOptions, "style">) =>
      toast.success(message, { ...options, style: successStyle }),
    error: (message: string, options?: Omit<ToastOptions, "style">) =>
      toast.error(message, { ...options, style: errorStyle }),
    warning: (message: string, options?: Omit<ToastOptions, "style">) =>
      toast.warning(message, { ...options, style: warningStyle }),
    info: (message: string, options?: Omit<ToastOptions, "style">) =>
      toast.info(message, { ...options, style: infoStyle }),
    promise: toast.promise,
    dismiss: toast.dismiss,
  };
}