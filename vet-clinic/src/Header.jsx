import { Link, useNavigate } from "react-router-dom";
import "./Header.css";
import { AuthContext } from "./AuthContext";
import React, { useContext } from "react";

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header>
      <h1 id="title">Vet Clinic</h1>
      {user && (
        <div id="nav">
          {user.role === "vet" && (
            <>
              <Link to="/Owner" className="navItem">Owner</Link>
              <Link to={`/Visit/${user.id}`} className="navItem">Visit</Link>
            </>
          )}

          <Link to="/Pet" className="navItem">Pet</Link>
          <button onClick={handleLogout} className="navItem">Logout</button>
        </div>
      )}
    </header>
  );
};

export default Header;
