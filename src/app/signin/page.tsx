import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ErrorMessage } from "@/app/_components/error-message";
import { SignInButton } from "@/app/_components/sign-in-button";
import { getUserEmail } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

type Props = {
  searchParams: { callbackUrl?: string | string[]; error?: string | string[] };
};

export default async function SignInPage({ searchParams }: Props) {
  if (await getUserEmail()) {
    redirect("/");
  }

  const callbackUrl = typeof searchParams.callbackUrl === "string" ? searchParams.callbackUrl : "/";

  return (
    <div className="page max-w-lg py-12 text-center md:py-20">
      <Image
        src="/favicon/apple-touch-icon-v2.png"
        alt=""
        width={112}
        height={112}
        priority
        className="mx-auto rounded-full bg-white"
      />
      <h1 className="mt-6 font-display text-4xl text-leaf-dark md:text-5xl">The Cardon family cookbook</h1>
      <p className="mb-8 mt-3 text-lg">Our recipes are just for family. Sign in with your Google account to see them.</p>
      {searchParams.error && (
        <div className="mb-6 text-left">
          <ErrorMessage>
            {searchParams.error === "AccessDenied"
              ? "That Google account isn't on the family list. Try another account, or ask for yours to be added."
              : "Signing in didn't work. Please try again."}
          </ErrorMessage>
        </div>
      )}
      <SignInButton callbackUrl={callbackUrl} />
    </div>
  );
}
