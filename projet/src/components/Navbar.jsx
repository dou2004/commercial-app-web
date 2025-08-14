import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav
      style={{
        background: "#1d4ed8",
        padding: "12px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        color: "#fff",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Logo */}
      <Link
        to="/"
        style={{
          fontSize: "1.5rem",
          fontWeight: "700",
          color: "#fff",
          textDecoration: "none",
        }}
      >
        MyStore
      </Link>

      {/* Links */}
      <div style={{ display: "flex", gap: "16px" }}>
        {!token ? (
          <>
            <Link
              to="/login"
              style={{
                color: "#fff",
                textDecoration: "none",
                fontWeight: "500",
              }}
            >
              Login
            </Link>
            <Link
              to="/register"
              style={{
                color: "#fff",
                textDecoration: "none",
                fontWeight: "500",
              }}
            >
              Register
            </Link>
          </>
        ) : (
          <button
            onClick={handleLogout}
            style={{
              background: "#ef4444",
              color: "#fff",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "500",
            }}
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
