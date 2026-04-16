import { memo, useState, useEffect, useCallback, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../utils/axios";
import { Sun, Moon, LayoutGrid, User, Inbox, LogOut, Users } from "lucide-react";
import Logo from "./ui/Logo";
import Avatar from "./ui/Avatar";

// ── Nav link definition ────────────────────────────────────
// Defined outside component so it's never recreated.
const NAV_ITEMS = [
  { to: "/feed",        label: "Discover", icon: LayoutGrid },
  { to: "/friends",     label: "Friends",  icon: Users },
  { to: "/connections", label: "Requests", icon: Inbox,  badge: true },
  { to: "/profile",     label: "Profile",  icon: User },
];

// ── Desktop dropdown link ──────────────────────────────────
const DropdownLink = memo(function DropdownLink({ to, label, Icon, badge, active }) {
  return (
    <li>
      <Link
        to={to}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
          active ? "bg-primary/10 text-primary" : "hover:bg-base-200 text-base-content"
        }`}
      >
        <Icon
          className={`w-4 h-4 ${active ? "text-primary" : "text-base-content/50"}`}
          aria-hidden="true"
        />
        {label}
        {badge > 0 && (
          <span className="ml-auto inline-flex items-center justify-center w-5 h-5 bg-error text-error-content text-[10px] font-bold rounded-full">
            {badge > 9 ? "9+" : badge}
          </span>
        )}
      </Link>
    </li>
  );
});

// ── Mobile tab bar link ────────────────────────────────────
const TabLink = memo(function TabLink({ to, label, Icon, badge, active }) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      aria-label={badge > 0 ? `${label} (${badge > 9 ? "9+" : badge} pending)` : label}
      className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 text-[11px] font-semibold relative transition-colors ${
        active ? "text-primary" : "text-base-content/40"
      }`}
    >
      <Icon
        className={`w-5 h-5 transition-transform ${active ? "scale-110" : ""}`}
        aria-hidden="true"
      />
      {label}
      {badge > 0 && (
        <span
          className="absolute top-1.5 left-1/2 translate-x-2 w-4 h-4 bg-error text-error-content text-[9px] font-bold rounded-full flex items-center justify-center"
          aria-hidden="true"
        >
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </Link>
  );
});

// ── Main Navbar ────────────────────────────────────────────
export default function Navbar() {
  const { user, setUser, theme, toggleTheme } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [pendingCount, setPendingCount] = useState(0);

  // Re-fetch pending count whenever route changes (or user changes)
  useEffect(() => {
    if (!user) { setPendingCount(0); return; }
    axiosInstance
      .get("/recievedConnectionRequests")
      .then((res) => setPendingCount((res.data.data || []).length))
      .catch(() => {});
  }, [user, location.pathname]);

  const handleLogout = useCallback(async () => {
    try { await axiosInstance.post("/logout"); } catch { /* ignore */ }
    setUser(null);
    navigate("/login");
  }, [setUser, navigate]);

  // Enrich NAV_ITEMS with live badge count — memo so it's stable
  const navItems = useMemo(
    () =>
      NAV_ITEMS.map((item) => ({
        ...item,
        badgeCount: item.badge ? pendingCount : 0,
      })),
    [pendingCount]
  );

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="bg-base-100/95 backdrop-blur-md border-b border-base-300 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex h-14 items-center">

          {/* Logo */}
          <Link
            to={user ? "/feed" : "/"}
            className="select-none group transition-opacity hover:opacity-80"
            aria-label="StackMate home"
          >
            <Logo size="md" />
          </Link>

          <div className="flex-1" aria-hidden="true" />

          {/* Right-side controls */}
          <div className="flex items-center gap-2">

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="btn btn-ghost btn-sm btn-circle hover:rotate-12 transition-transform"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark"
                ? <Sun  className="w-4 h-4 text-warning" aria-hidden="true" />
                : <Moon className="w-4 h-4 text-primary" aria-hidden="true" />}
            </button>

            {user ? (
              <div className="dropdown dropdown-end">
                {/* Avatar trigger */}
                <div
                  tabIndex={0}
                  role="button"
                  aria-label="Open account menu"
                  aria-haspopup="true"
                  className="flex items-center gap-2 cursor-pointer rounded-xl hover:bg-base-200 px-2 py-1.5 transition-colors"
                >
                  <div className="relative">
                    <Avatar
                      photoUrl={user.photoUrl}
                      firstName={user.firstName}
                      lastName={user.lastName}
                      size="sm"
                      ring="ring-2 ring-primary ring-offset-1 ring-offset-base-100"
                    />
                    {pendingCount > 0 && (
                      <span
                        className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-error rounded-full border-2 border-base-100"
                        aria-label={`${pendingCount} pending requests`}
                      />
                    )}
                  </div>
                  <span className="hidden sm:block text-sm font-semibold max-w-[80px] truncate">
                    {user.firstName}
                  </span>
                </div>

                {/* Dropdown menu */}
                <div
                  tabIndex={0}
                  role="menu"
                  className="dropdown-content mt-2 w-60 bg-base-100 border border-base-300 rounded-2xl shadow-2xl overflow-hidden animate-fadeIn"
                >
                  {/* User header */}
                  <div className="px-4 pt-4 pb-3 bg-gradient-to-r from-primary/10 to-secondary/10 border-b border-base-300">
                    <div className="flex items-center gap-3">
                      <Avatar
                        photoUrl={user.photoUrl}
                        firstName={user.firstName}
                        lastName={user.lastName}
                        size="md"
                        ring="ring-2 ring-primary/30"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-xs text-base-content/50 truncate">{user.emailId}</p>
                      </div>
                    </div>
                  </div>

                  {/* Nav links */}
                  <ul className="p-2 space-y-0.5" role="none">
                    {navItems.map(({ to, label, icon: Icon, badgeCount }) => (
                      <DropdownLink
                        key={to}
                        to={to}
                        label={label}
                        Icon={Icon}
                        badge={badgeCount}
                        active={location.pathname === to}
                      />
                    ))}
                  </ul>

                  {/* Sign out */}
                  <div className="border-t border-base-300 p-2">
                    <button
                      onClick={handleLogout}
                      role="menuitem"
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-error hover:bg-error/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login"  className="btn btn-ghost btn-sm">Login</Link>
                <Link to="/signup" className="btn btn-primary btn-sm rounded-xl px-4">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom tab bar — authenticated only */}
      {user && (
        <nav
          className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-base-100/95 backdrop-blur-md border-t border-base-300 flex"
          aria-label="Mobile navigation"
        >
          {navItems.map(({ to, label, icon: Icon, badgeCount }) => (
            <TabLink
              key={to}
              to={to}
              label={label}
              Icon={Icon}
              badge={badgeCount}
              active={location.pathname === to}
            />
          ))}
        </nav>
      )}
    </header>
  );
}
