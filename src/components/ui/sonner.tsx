import { useAppearance } from "@/hooks/use-appearance"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const toastStyles: Record<string, React.CSSProperties> = {
  success: {
    backgroundColor: "#003f7d",
    borderColor: "#002d5b",
    color: "#f8fafc",
  },
  error: {
    backgroundColor: "#dc2626",
    borderColor: "#b91c1c",
    color: "#f8fafc",
  },
  warning: {
    backgroundColor: "#f59e0b",
    borderColor: "#d97706",
    color: "#0f172a",
  },
  info: {
    backgroundColor: "#0f172a",
    borderColor: "#334155",
    color: "#f8fafc",
  },
};

const Toaster = ({ ...props }: ToasterProps) => {
  const { appearance = "system" } = useAppearance()

  return (
    <Sonner
      theme={appearance as ToasterProps["theme"]}
      position="top-center"
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-5" />
        ),
        info: (
          <InfoIcon className="size-5" />
        ),
        warning: (
          <TriangleAlertIcon className="size-5" />
        ),
        error: (
          <OctagonXIcon className="size-5" />
        ),
        loading: (
          <Loader2Icon className="size-5 animate-spin" />
        ),
      }}
      toastOptions={{
        classNames: {
          toast: "cn-toast w-[min(92vw,520px)] min-h-16 px-5 py-4 text-base shadow-lg",
          title: "text-base font-semibold",
          description: "text-sm leading-6",
        },
        success: { style: toastStyles.success },
        error: { style: toastStyles.error },
        warning: { style: toastStyles.warning },
        info: { style: toastStyles.info },
      } as ToasterProps["toastOptions"]}
      {...props}
    />
  )
}

export { Toaster }
