import React, { useState } from "react";
import { Container, Logo, LogoutBtn } from "..";
import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaUser } from "react-icons/fa";
import { BRAND } from "../../brand";

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
    isActive
      ? "bg-lav-100 text-brand"
      : "text-mute hover:bg-lav-100 hover:text-ink"
  }`;

function Header() {
  const authStatus = useSelector((state) => state.auth.status);
  const user = useSelector((state) => state.auth.userData);

  const [menuOpen, setMenuOpen] = useState(false);

  // Get the latest profile picture from Redux
  const profileImage = user?.profilePicture || "";

  const profileName = user?.name || "My Profile";

  // Reusable Profile Icon
  const ProfileIcon = ({ mobile = false }) => (
    <Link
      to="/profile"
      onClick={() => setMenuOpen(false)}
      title="My Profile"
      aria-label="My Profile"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-lav-200 bg-lav-100 text-brand transition hover:border-brand hover:bg-lav-200 ${
        mobile ? "h-11 w-11" : "ml-2 h-10 w-10"
      }`}
    >
      {profileImage ? (
        <img
          src={profileImage}
          alt={profileName}
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <span className="text-sm font-bold">
          {user?.name ? (
            user.name.charAt(0).toUpperCase()
          ) : (
            <FaUser size={15} />
          )}
        </span>
      )}
    </Link>
  );

  const navItems = [
    { name: "Home", slug: "/", active: true },
    { name: "All posts", slug: "/all-posts", active: authStatus },
    { name: "Log in", slug: "/login", active: !authStatus },
  ].filter((item) => item.active);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/85 backdrop-blur-lg">
      <Container>
        <nav className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5"
            onClick={() => setMenuOpen(false)}
          >
            <Logo width="38px" />
            <span className="text-xl font-extrabold tracking-tight">
              {BRAND}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => (
              <NavLink key={item.name} to={item.slug} end className={linkClass}>
                {item.name}
              </NavLink>
            ))}

            {authStatus ? (
              <>
                <Link
                  to="/add-post"
                  className="btn-grad ml-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                >
                  + New post
                </Link>

                {/* Profile Picture */}
                <ProfileIcon />

                <span className="ml-2">
                  <LogoutBtn />
                </span>
              </>
            ) : (
              <Link
                to="/signup"
                className="btn-grad ml-2 rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                Sign up
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-full hover:bg-lav-100 sm:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span
              className={`h-0.5 w-5 rounded bg-ink transition-transform ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-0.5 w-5 rounded bg-ink transition-opacity ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-0.5 w-5 rounded bg-ink transition-transform ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </button>
        </nav>
      </Container>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-line bg-white sm:hidden">
          <Container>
            <div className="flex flex-col gap-2 py-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.slug}
                  end
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  {item.name}
                </NavLink>
              ))}

              {authStatus ? (
                <>
                  {/* Mobile Profile */}
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-lav-100"
                  >
                    <ProfileIcon mobile />

                    <div>
                      <p className="font-bold text-ink">{profileName}</p>
                      <p className="text-xs text-mute">View your profile</p>
                    </div>
                  </Link>

                  <Link
                    to="/add-post"
                    onClick={() => setMenuOpen(false)}
                    className="btn-grad mt-2 rounded-full px-5 py-3 text-center text-sm font-semibold"
                  >
                    + New post
                  </Link>

                  <div className="mt-2">
                    <LogoutBtn />
                  </div>
                </>
              ) : (
                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="btn-grad mt-2 rounded-full px-5 py-3 text-center text-sm font-semibold"
                >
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
