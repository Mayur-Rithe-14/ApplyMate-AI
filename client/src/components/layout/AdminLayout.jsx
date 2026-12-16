import AdminNavbar from "./AdminNavbar";

const AdminLayout = ({children}) => {
  return (
    <div className="app-container">
      <AdminNavbar />

      <main className="main-content">{children}</main>

      <footer className="app-footer">
        © 2026 ApplyMate AI. Your career, powered by AI.
      </footer>
    </div>
  );
};

export default AdminLayout;
