import Link from "next/link";
import BrandMark from "./BrandMark";
import Icon from "./Icon";

const navigation = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/projects", label: "Projects", icon: "projects" },
  { href: "/publishing-queue", label: "Publishing queue", icon: "queue", badge: "1" },
  { href: "/settings/accounts", label: "Settings", icon: "settings" },
];

export default function AppShell({ children, active = "Home" }) {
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
          <div className="avatar">AP</div>
          <div className="profile-copy"><strong>Asha Patel</strong><span>Grade 7 Science</span></div>
          <button className="icon-button profile-menu-button" aria-label="Account menu" title="Account menu"><Icon name="more" /></button>
        </div>
      </aside>
      <main className="studio-main">
        <header className="mobile-topbar">
          <Link href="/" aria-label="Knowmotion home"><BrandMark /></Link>
          <Link className="avatar avatar-small" href="/sign-in" aria-label="Sign in">AP</Link>
        </header>
        {children}
      </main>
    </div>
  );
}
