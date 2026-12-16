import {
  LayoutDashboard,
  PlusCircle,
  BriefcaseBusiness,
  Bell,
  Settings,
  LogOut,
} from "lucide-react";

import {useNavigate, NavLink} from "react-router-dom";
import {useAuth} from "../../context/AuthContext";

const CompanyNavbar = () => {
  const navigate = useNavigate();
  const {user, logout} = useAuth();

  const navItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/company",
    },
    {
      name: "Post a Job",
      icon: PlusCircle,
      path: "/company/jobs/new",
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", {replace: true});
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const getInitial = () => {
    const name = user?.profile?.companyName || user?.companyName || user?.name;

    return name?.charAt(0).toUpperCase() || "C";
  };

  const companyName =
    user?.profile?.companyName ||
    user?.companyName ||
    user?.name ||
    "My Company";

  return (
    <header className="navbar">
      {/* Brand */}
      <NavLink to="/company" className="brand">
        <div className="brand-icon">
          <BriefcaseBusiness size={21} />
        </div>

        <span>
          ApplyMate<span className="brand-ai"> AI</span>
        </span>
      </NavLink>

      {/* Company Navigation */}
      <nav className="nav-links">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              key={item.name}
              end
              className={({isActive}) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={17} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Right Side Actions */}
      <div className="nav-actions">
        <button
          className="icon-button"
          aria-label="Notifications"
          type="button"
        >
          <Bell size={19} />
        </button>

        <button
          className="icon-button"
          aria-label="Settings"
          type="button"
        >
          <Settings size={19} />
        </button>

        <div className="profile-button">
          <div className="avatar">{getInitial()}</div>
          <span>{companyName}</span>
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

export default CompanyNavbar;
