import React, { useState } from "react";
import { Container, Logo, LogoutBtn } from "..";
import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { BRAND } from "../../brand";

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
    isActive ? "bg-lav-100 text-brand" : "text-mute hover:bg-lav-100 hover:text-ink"
  }`;

function Header() {
  const authStatus = useSelector((state) => state.auth.status);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { name: "Home", slug: "/", active: true },
    { name: "All posts", slug: "/all-posts", active: authStatus },
    { name: "Log in", slug: "/login", active: !authStatus },
  ].filter((i) => i.active);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/85 backdrop-blur-lg">
      <Container>
        <nav className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setMenuOpen(false)}>
            <Logo width="38px" />
            <span className="text-xl font-extrabold tracking-tight">{BRAND}</span>
          </Link>

          <div className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => (
              <NavLink key={item.name} to={item.slug} end className={linkClass}>
                {item.name}
              </NavLink>
            ))}
            {authStatus ? (
              <>
                <Link to="/add-post" className="btn-grad ml-2 rounded-full px-5 py-2.5 text-sm font-semibold">
                  + New post
                </Link>
                <span className="ml-2"><LogoutBtn /></span>
              </>
            ) : (
              <Link to="/signup" className="btn-grad ml-2 rounded-full px-5 py-2.5 text-sm font-semibold">
                Sign up
              </Link>
            )}
          </div>

          <button
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-full hover:bg-lav-100 sm:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span className={`h-0.5 w-5 rounded bg-ink transition-transform ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`h-0.5 w-5 rounded bg-ink transition-opacity ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`h-0.5 w-5 rounded bg-ink transition-transform ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </button>
        </nav>
      </Container>

      {menuOpen && (
        <div className="border-t border-line bg-white sm:hidden">
          <Container>
            <div className="flex flex-col gap-1 py-3">
              {navItems.map((item) => (
                <NavLink key={item.name} to={item.slug} end onClick={() => setMenuOpen(false)} className={linkClass}>
                  {item.name}
                </NavLink>
              ))}
              {authStatus ? (
                <>
                  <Link to="/add-post" onClick={() => setMenuOpen(false)} className="btn-grad mt-2 rounded-full px-5 py-3 text-center text-sm font-semibold">
                    + New post
                  </Link>
                  <div className="mt-2"><LogoutBtn /></div>
                </>
              ) : (
                <Link to="/signup" onClick={() => setMenuOpen(false)} className="btn-grad mt-2 rounded-full px-5 py-3 text-center text-sm font-semibold">
                  Sign up
                </Link>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}

export default Header;
