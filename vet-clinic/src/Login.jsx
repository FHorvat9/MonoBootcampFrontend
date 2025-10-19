import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginVet, loginOwner } from "./loginService"; 
import { AuthContext } from "./AuthContext";

function Login() {
  const [vetEmail, setVetEmail] = useState("");
  const [vetPassword, setVetPassword] = useState("");
  const [vetMessage, setVetMessage] = useState("");

  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ownerMessage, setOwnerMessage] = useState("");

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/Pet"); 
    }
  }, [user, navigate]);

  const handleVetLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await loginVet({ email: vetEmail, password: vetPassword });
      if (res.data) {
        login(res.data.id, "vet");
        navigate("/Owner");
      }
    } catch (error) {
      setVetMessage("Vet login failed.");
    }
  };

  const handleOwnerLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await loginOwner({ email: ownerEmail, password: ownerPassword });
      if (res.data) {
        login(res.data.id, "owner");
        navigate("/Pet");
      }
    } catch (error) {
      setOwnerMessage("Pet owner login failed.");
    }
  };

  return (
    <div style={{ display: "flex", gap: "50px", justifyContent: "center" }}>
      <div>
        <h2>Vet Login</h2>
        <form onSubmit={handleVetLogin}>
          <input
            type="email"
            placeholder="Email"
            value={vetEmail}
            onChange={(e) => setVetEmail(e.target.value)}
            required
          />
          <br />
          <input
            type="password"
            placeholder="Password"
            value={vetPassword}
            onChange={(e) => setVetPassword(e.target.value)}
            required
          />
          <br />
          <button type="submit">Login</button>
        </form>
        <p>{vetMessage}</p>
      </div>

      <div>
        <h2>Pet Owner Login</h2>
        <form onSubmit={handleOwnerLogin}>
          <input
            type="email"
            placeholder="Email"
            value={ownerEmail}
            onChange={(e) => setOwnerEmail(e.target.value)}
            required
          />
          <br />
          <input
            type="password"
            placeholder="Password"
            value={ownerPassword}
            onChange={(e) => setOwnerPassword(e.target.value)}
            required
          />
          <br />
          <button type="submit">Login</button>
        </form>
        <p>{ownerMessage}</p>
      </div>
      <div style={{ position: "absolute", marginTop: "200px" }}>
        <button onClick={() => navigate("/register")}>Go to Register</button>
      </div>
    </div>
  );
}

export default Login;
