"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { clearLocalGym } from "../../lib/gymSettings";
import { takePendingSave } from "../../lib/swaps";
import { useAuth } from "../../lib/useAuth";
import ThemeToggle from "./ThemeToggle";

export default function AppHeader() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const navRef = useRef(null);
  const [hasMore, setHasMore] = useState(false);

  // On narrow screens the links scroll sideways: keep the current page's link
  // in view, and fade the edge while there's more to the right.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const update = () => setHasMore(nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4);
    nav.querySelector(".is-current")?.scrollIntoView({ block: "nearest", inline: "center" });
    update();
    nav.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      nav.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname, user, ready]);

  async function logOut() {
    // Leave nothing behind for the next person on this browser: their equipment
    // setting, a swap waiting to be saved, or anything still shown on the page.
    clearLocalGym();
    takePendingSave();
    await supabase?.auth.signOut();
    clearLocalGym(); // again, in case the page saved it while signing out
    window.location.assign("/");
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
        <div ref={navRef} className={`appnav-inner ${hasMore ? "has-more" : ""}`}>
          {link("/", "Search")}
          {link("/saved", "Saved")}
          {user && link("/checkin", "Check-in")}
          {user && link("/dashboard", "Dashboard")}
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
