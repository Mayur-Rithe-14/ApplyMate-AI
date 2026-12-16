import CompanyNavbar from "./CompanyNavbar";

const CompanyLayout = ({children}) => {
  return (
    <div className="app-container">
      <CompanyNavbar />

      <main className="main-content">{children}</main>

      <footer className="app-footer">
        © 2026 ApplyMate AI. Your career, powered by AI.
      </footer>
    </div>
  );
};

export default CompanyLayout;
