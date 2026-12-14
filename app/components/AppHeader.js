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
  const menuRef = useRef(null);
  const [hasMore, setHasMore] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // On narrow screens the page links scroll sideways if they don't fit: keep the
  // current page's link in view, and fade the edge while there's more to the right.
  // The account controls sit outside that strip, so they're always on screen.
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

  // Close the account menu on a page change, a click outside it, or Escape.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuRef.current?.querySelector(".account-button")?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  async function logOut() {
    // Leave nothing behind for the next person on this browser: their equipment
    // setting, a swap waiting to be saved, or anything still shown on the page.
    clearLocalGym();
    takePendingSave();
    await supabase?.auth.signOut();
    clearLocalGym(); // again, in case the page saved it while signing out
    window.location.assign("/");
  }

  const link = (href, label, extra = "") => (
    <Link href={href} className={`nav-link ${extra} ${pathname === href ? "is-current" : ""}`} aria-current={pathname === href ? "page" : undefined}>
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
          <div ref={navRef} className={`appnav-links ${hasMore ? "has-more" : ""}`}>
            {link("/", "Search")}
            {link("/saved", "Saved")}
            {user && link("/checkin", "Check-in")}
            {user && link("/dashboard", "Dashboard")}
            {user && link("/profile", "Profile", "wide-only")}
          </div>
          {ready &&
            (user ? (
              <div className="appnav-account">
                {/* Wide screens: email, Profile (above) and Log out inline. */}
                <span className="appnav-user wide-only" title={user.email}>
                  {user.email}
                </span>
                <button type="button" className="nav-link nav-button wide-only" onClick={logOut}>
                  Log out
                </button>
                {/* Phones: Profile and Log out in a small account menu. */}
                <div ref={menuRef} className="account-menu narrow-only">
                  <button
                    type="button"
                    className={`nav-link nav-button account-button ${pathname === "/profile" ? "is-current" : ""}`}
                    aria-label="Account"
                    title="Account"
                    aria-expanded={menuOpen}
                    aria-controls="account-menu"
                    onClick={() => setMenuOpen((v) => !v)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="8.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
                      <path d="M5 20c1.2-3.5 3.8-5 7-5s5.8 1.5 7 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <svg className="account-caret" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {menuOpen && (
                    <div id="account-menu" className="account-dropdown">
                      <p className="account-email" title={user.email}>
                        {user.email}
                      </p>
                      <Link
                        href="/profile"
                        className="account-item"
                        aria-current={pathname === "/profile" ? "page" : undefined}
                        onClick={() => setMenuOpen(false)}
                      >
                        Profile
                      </Link>
                      <button type="button" className="account-item" onClick={logOut}>
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="appnav-account">{link("/login", "Log in")}</div>
            ))}
        </div>
      </nav>
    </header>
  );
}
