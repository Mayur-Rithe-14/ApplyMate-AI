import {useState} from "react";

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
  ChevronDown,
} from "lucide-react";

import {useNavigate, NavLink, useLocation} from "react-router-dom";

import {useAuth} from "../../context/AuthContext";

import "./Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {user, logout} = useAuth();

  const [moreOpen, setMoreOpen] = useState(false);

  const mainItems = [
    {name: "Dashboard", icon: LayoutDashboard, path: "/"},
    {name: "Browse Jobs", icon: BriefcaseBusiness, path: "/jobs"},
    {name: "My Applications", icon: FileSearch, path: "/applications"},
    {name: "AI CV Matching", icon: FileSearch, path: "/matching"},
  ];

  const moreItems = [
    {name: "Cover Letters", icon: Mail, apath: "/cover-letters"},
    {name: "AI Interview", icon: BrainCircuit, path: "/interview"},
    {name: "Activities", icon: Activity, path: "/activities"},
  ];

  const isMoreActive = moreItems.some(
    (item) => location.pathname === item.path,
  );

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", {replace: true});
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const getInitial = () => {
    return user?.name?.charAt(0).toUpperCase() || "U";
  };

  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        <div className="brand-icon">
          <BriefcaseBusiness size={21} />
        </div>

        <span>
          ApplyMate<span className="brand-ai"> AI</span>
        </span>
      </NavLink>

      <nav className="nav-links">
        {mainItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              key={item.name}
              end={item.path === "/"}
              className={({isActive}) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={17} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}

        <div className="nav-more-wrapper">
          <button
            type="button"
            className={`nav-link nav-more-btn ${isMoreActive ? "active" : ""}`}
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
          >
            <span>More</span>

            <ChevronDown
              size={16}
              className={moreOpen ? "chevron-rotated" : ""}
            />
          </button>

          {moreOpen && (
            <div className="nav-more-dropdown">
              {moreItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    onClick={() => setMoreOpen(false)}
                    className={({isActive}) =>
                      isActive ? "nav-more-item active" : "nav-more-item"
                    }
                  >
                    <Icon size={17} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      <div className="nav-actions">
        <button
          className="icon-button"
          aria-label="Notifications"
          type="button"
        >
          <Bell size={19} />
          <span className="notification-dot"></span>
        </button>

        <button className="icon-button" aria-label="Settings" type="button">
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
          type="button"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
