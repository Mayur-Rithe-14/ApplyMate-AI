import {
  Building2,
  LogOut,
  BriefcaseBusiness,
  Briefcase,
  ShieldCheck,
  LayoutDashboard,
} from "lucide-react";

import {NavLink, useNavigate} from "react-router-dom";
import {useAuth} from "../../context/AuthContext";

const AdminNavbar = () => {
  const navigate = useNavigate();
  const {user, logout} = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", {replace: true});
    } catch (error) {
      console.error("Admin logout failed:", error);
    }
  };

  const getInitial = () => {
    return user?.name?.charAt(0).toUpperCase() || "A";
  };

  return (
    <header className="navbar admin-navbar">
      {/* Brand */}
      <NavLink to="/admin/dashboard" className="brand">
        <div className="brand-icon">
          <BriefcaseBusiness size={21} />
        </div>

        <span>
          ApplyMate<span className="brand-ai"> AI</span>
        </span>
      </NavLink>

      {/* Navigation */}
      <nav className="nav-links">
        <NavLink
          to="/admin/dashboard"
          className={({isActive}) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <LayoutDashboard size={17} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/admin/companies"
          className={({isActive}) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <Building2 size={17} />
          <span>Companies</span>
        </NavLink>

        <NavLink
          to="/admin/jobs"
          className={({isActive}) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <Briefcase size={17} />
          <span>Jobs</span>
        </NavLink>
      </nav>

      {/* Profile */}
      <div className="nav-actions">
        <div className="admin-role-label">
          <ShieldCheck size={15} />
          <span>Administrator</span>
        </div>

        <div className="profile-button">
          <div className="avatar">{getInitial()}</div>
          <span>{user?.name || "Admin"}</span>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default AdminNavbar;
