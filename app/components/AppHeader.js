"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../lib/useAuth";
import ThemeToggle from "./ThemeToggle";

export default function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready } = useAuth();

  async function logOut() {
    await supabase?.auth.signOut();
    router.push("/");
  }

  const link = (href, label) => (
    <Link href={href} className={`nav-link ${pathname === href ? "is-current" : ""}`} aria-current={pathname === href ? "page" : undefined}>
      {label}
    </Link>
  );

  return (
    <header className="appbar">
      <div className="appbar-inner">
        <Link href="/" className="brand">
          <svg className="logo" viewBox="0 0 40 40" aria-hidden="true">
            <rect width="40" height="40" rx="10" fill="#fff" />
            <rect x="6" y="13" width="5" height="14" rx="1.5" fill="currentColor" />
            <rect x="11.5" y="16" width="3.5" height="8" rx="1" fill="currentColor" />
            <rect x="15" y="18.5" width="10" height="3" fill="currentColor" />
            <rect x="25" y="16" width="3.5" height="8" rx="1" fill="currentColor" />
            <rect x="29" y="13" width="5" height="14" rx="1.5" fill="currentColor" />
          </svg>
          <div>
            <h1>4everLift</h1>
            <p className="tagline">Train around it, not through it.</p>
          </div>
        </Link>
        <ThemeToggle />
      </div>
      <nav className="appnav" aria-label="Main">
        <div className="appnav-inner">
          {link("/", "Search")}
          {link("/saved", "Saved")}
          {user && link("/profile", "Profile")}
          <span className="appnav-spacer" />
          {ready &&
            (user ? (
              <>
                <span className="appnav-user" title={user.email}>
                  {user.email}
                </span>
                <button type="button" className="nav-link nav-button" onClick={logOut}>
                  Log out
                </button>
              </>
            ) : (
              link("/login", "Log in")
            ))}
        </div>
      </nav>
    </header>
  );
}
