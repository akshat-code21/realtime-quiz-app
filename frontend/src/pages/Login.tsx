import { Link } from "react-router-dom";
import { PublicLayout } from "@/layouts/PublicLayout";
import { HugeiconsIcon } from "@hugeicons/react";
import { Quiz02Icon } from "@hugeicons/core-free-icons";
import { SignIn } from "@clerk/clerk-react";

export function Login() {
  return (
    <PublicLayout variant="auth">
      <div className="font-display flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <HugeiconsIcon
                icon={Quiz02Icon}
                size={24}
                color="currentColor"
                strokeWidth={1.5}
              />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to your account to continue
            </p>
          </div>

          <SignIn
            withSignUp={true}
            oauthFlow="popup"
            forceRedirectUrl={"/dashboard"}
          />

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
