
import {
  LayoutDashboard,
  FileSearch,
  Mail,
  BrainCircuit,
  Activity,
  Bell,
  Settings,
  BriefcaseBusiness,
  LogOut,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "AI CV Matching", icon: FileSearch, path: "/matching" },
    { name: "Cover Letters", icon: Mail, path: "/cover-letters" },
    { name: "AI Interview", icon: BrainCircuit, path: "/interview" },
    { name: "Activities", icon: Activity, path: "/activities" },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const getInitial = () => {
    return user?.name?.charAt(0).toUpperCase() || "U";
  };

  return (
    <header className="navbar">
      <a href="/" className="brand">
        <div className="brand-icon">
          <BriefcaseBusiness size={21} />
        </div>

        <span>
          ApplyMate<span className="brand-ai"> AI</span>
        </span>
      </a>

      <nav className="nav-links">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <a
              href={item.path}
              key={item.name}
              className={
                item.name === "AI CV Matching"
                  ? "nav-link active"
                  : "nav-link"
              }
            >
              <Icon size={17} />
              <span>{item.name}</span>
            </a>
          );
        })}
      </nav>

      <div className="nav-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot"></span>
        </button>

        <button className="icon-button" aria-label="Settings">
          <Settings size={19} />
        </button>

        <div className="profile-button">
          <div className="avatar">{getInitial()}</div>

          <span>{user?.name || "My Account"}</span>
        </div>

        <button
          className="icon-button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
