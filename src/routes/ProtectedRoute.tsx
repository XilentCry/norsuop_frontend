import { Navigate, Outlet, useLocation } from "react-router";
import { CircleAlert, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthMessageLayout } from "@/components/auth-message-layout";
import { ApiError } from "../api/client";
import { useCurrentUser } from "../features/auth/queries";

export function ProtectedRoute() {
  const location = useLocation();
  const userQuery = useCurrentUser();
  if (userQuery.isPending)
    return (
      <AuthMessageLayout
        icon={<Loader2 className="size-8 animate-spin" aria-hidden="true" />}
        eyebrow="AUTHENTICATING"
        title="Checking your session"
        description="Please wait while we verify your account."
      />
    );
  if (
    userQuery.isError &&
    userQuery.error instanceof ApiError &&
    userQuery.error.status === 401
  ) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (userQuery.isError)
    return (
      <AuthMessageLayout
        icon={<CircleAlert className="size-8" aria-hidden="true" />}
        eyebrow="SESSION ERROR"
        title="Session verification failed"
        description="We could not verify your session. Please try again."
      >
        <Button
          type="button"
          onClick={() => void userQuery.refetch()}
          className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#064b9b] shadow-lg hover:bg-blue-50"
        >
          Try again
        </Button>
      </AuthMessageLayout>
    );
  return <Outlet />;
}
