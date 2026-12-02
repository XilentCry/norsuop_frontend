import { useAppearance } from "@/hooks/use-appearance"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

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
      style={
        {
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
         classNames: {
           toast: "cn-toast w-[min(92vw,520px)] min-h-16 px-5 py-4 text-base shadow-lg",
           title: "text-base font-semibold",
           description: "text-sm leading-6",
         },
      }}
      {...props}
    />
  )
}

export { Toaster }
