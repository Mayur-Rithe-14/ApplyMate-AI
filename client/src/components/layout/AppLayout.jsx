import Navbar from "./Navbar";

const AppLayout = ({children}) => {
  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">{children}</main>

      <footer className="app-footer">
        © 2026 ApplyMate AI. Your career, powered by AI.
      </footer>
    </div>
  );
};

export default AppLayout;
