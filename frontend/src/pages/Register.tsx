import { Link } from "react-router-dom";
import { PublicLayout } from "@/layouts/PublicLayout";
import { HugeiconsIcon } from "@hugeicons/react";
import { Quiz02Icon } from "@hugeicons/core-free-icons";
import { SignIn } from "@clerk/clerk-react";

export function Register() {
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
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Start hosting interactive quizzes in seconds
            </p>
          </div>
          <SignIn
            withSignUp={true}
            oauthFlow="popup"
            forceRedirectUrl={"/dashboard"}
          />

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
