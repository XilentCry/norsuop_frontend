import { Link } from "react-router";
import { CircleAlert, Loader2, LogIn, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthMessageLayout } from "@/components/auth-message-layout";
import { ApiError } from "../../api/client";
import { useLogout } from "./mutations";
import { useCurrentUser } from "./queries";

function roleLabel(role: string): string {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function AuthBootstrap() {
  const userQuery = useCurrentUser();
  const logoutMutation = useLogout();

  function signOut() {
    logoutMutation.mutate(undefined, {
      onError: (error) => {
        if (error instanceof ApiError && error.status === 401) {
          logoutMutation.reset();
        }
      },
    });
  }

  if (userQuery.isPending) {
    return (
      <AuthMessageLayout
        icon={<Loader2 className="size-8 animate-spin" aria-hidden="true" />}
        eyebrow="AUTHENTICATING"
        title="Checking your session"
        description="Please wait while we verify your account."
      />
    );
  }

  if (userQuery.isError) {
    const error = userQuery.error;
    if (error instanceof ApiError && error.status === 401) {
      return (
        <AuthMessageLayout
          icon={<LogIn className="size-8" aria-hidden="true" />}
          eyebrow="AUTHENTICATION REQUIRED"
          title="NORSU Order Payment System"
          description="Your session is not signed in."
        >
          <Button
            render={<Link to="/login" />}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#064b9b] shadow-lg hover:bg-blue-50"
          >
            <LogIn className="size-4" aria-hidden="true" />
            Sign in
          </Button>
        </AuthMessageLayout>
      );
    }

    return (
      <AuthMessageLayout
        icon={<CircleAlert className="size-8" aria-hidden="true" />}
        eyebrow="CONNECTION ERROR"
        title="Unable to connect"
        description={
          error instanceof Error ? error.message : "The API could not be reached."
        }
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
  }

  const user = userQuery.data.data;
  return (
    <AuthMessageLayout
      icon={<UserRound className="size-8" aria-hidden="true" />}
      eyebrow="SESSION ACTIVE"
      title={`Welcome, ${user.name}`}
      description={`Signed in as ${roleLabel(user.role)}.`}
    >
      <div className="space-y-5">
        <p className="text-sm leading-6 text-blue-100">
          Feature screens will be migrated here incrementally.
        </p>
        <Button
          type="button"
          onClick={signOut}
          disabled={logoutMutation.isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#064b9b] shadow-lg hover:bg-blue-50"
        >
          {logoutMutation.isPending ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    </AuthMessageLayout>
  );
}
