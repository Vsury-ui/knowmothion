import Link from "next/link";
import BrandMark from "./BrandMark";
import Icon from "./Icon";
import SignOutButton from "./SignOutButton";

const navigation = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/projects", label: "Projects", icon: "projects" },
  { href: "/publishing-queue", label: "Publishing queue", icon: "queue", badge: "1" },
  { href: "/settings/accounts", label: "Settings", icon: "settings" },
];

export default function AppShell({ children, active = "Home", userName = "Creator" }) {
  const initials = userName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "KM";
  return (
    <div className="studio-shell">
      <aside className="sidebar">
        <Link className="sidebar-brand" href="/" aria-label="Knowmotion home"><BrandMark /></Link>
        <div className="sidebar-section-label">Studio</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link key={item.label} href={item.href} className={`nav-link${active === item.label ? " active" : ""}`} aria-current={active === item.label ? "page" : undefined}>
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-profile">
          <div className="avatar">{initials}</div>
          <div className="profile-copy"><strong>{userName}</strong><span>Knowmotion creator</span></div>
          <SignOutButton />
        </div>
      </aside>
      <main className="studio-main">
        <header className="mobile-topbar">
          <Link href="/" aria-label="Knowmotion home"><BrandMark /></Link>
          <SignOutButton />
        </header>
        {children}
      </main>
    </div>
  );
}
