"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export function SignInButton({ callbackUrl }: { callbackUrl: string }) {
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <button
      type="button"
      disabled={isLeaving}
      onClick={() => {
        setIsLeaving(true);
        signIn("google", { callbackUrl }).catch(() => setIsLeaving(false));
      }}
      className="button w-full text-lg sm:w-auto sm:px-8"
    >
      {isLeaving ? "Opening Google..." : "Sign in with Google"}
    </button>
  );
}
