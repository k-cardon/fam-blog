"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchForm } from "./search-form";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/recipe-index", label: "All recipes" },
  { href: "/create", label: "Add a recipe" },
];

export default function NavMenu() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => setIsOpen(false), [pathname]);

  const links = LINKS.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      onClick={() => setIsOpen(false)}
      className={`flex min-h-[3rem] items-center whitespace-nowrap rounded-lg px-3 font-bold transition-colors ${
        pathname === href ? "bg-white" : "hover:bg-white/50"
      }`}
    >
      {label}
    </Link>
  ));

  const signOutButton = (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/signin" })}
      className="min-h-[3rem] whitespace-nowrap rounded-lg px-3 text-left font-bold underline decoration-2 underline-offset-4 hover:bg-white/50"
    >
      Sign out
    </button>
  );

  return (
    <header className="print:hidden">
      <div className="bg-lemon">
        <div className="page flex min-h-[4.5rem] items-center gap-4">
          <Link href="/" className="flex items-center gap-2 rounded-lg font-display text-3xl text-leaf-dark">
            <Image src="/favicon/apple-touch-icon-v2.png" alt="" width={44} height={44} className="rounded-full" />
            Nodrac&apos;s
          </Link>

          {session && (
            <>
              <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
                {links}
              </nav>
              <div className="ml-auto hidden items-center gap-2 md:flex">
                {pathname !== "/recipe-index" && pathname !== "/" && (
                  <div className="hidden w-64 lg:block">
                    <SearchForm />
                  </div>
                )}
                <span className="hidden max-w-[12rem] truncate pl-2 xl:inline">{session.user?.name}</span>
                {signOutButton}
              </div>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls="phone-menu"
                onClick={() => setIsOpen(!isOpen)}
                className="ml-auto min-h-[3rem] rounded-lg border-2 border-leaf-dark px-4 font-bold text-leaf-dark md:hidden"
              >
                {isOpen ? "Close" : "Menu"}
              </button>
            </>
          )}
        </div>
        {session && isOpen && (
          <nav id="phone-menu" aria-label="Main" className="page flex flex-col gap-1 pb-4 text-lg md:hidden">
            {links}
            {signOutButton}
          </nav>
        )}
      </div>
      <div className="gingham h-4" aria-hidden="true" />
    </header>
  );
}
