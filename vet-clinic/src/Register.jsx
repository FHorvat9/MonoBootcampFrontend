import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerVet, registerOwner } from "./loginService";
import { AuthContext } from "./AuthContext";

function Register() {
  const [vetForm, setVetForm] = useState({
    fullName: "",
    specialization: "",
    phoneNumber: "",
    email: "",
    password: "",
  });

  const [ownerForm, setOwnerForm] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    address: "",
    password: "",
  });

  const [vetMessage, setVetMessage] = useState("");
  const [ownerMessage, setOwnerMessage] = useState("");
  const { user } = useContext(AuthContext);

  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/Pet");
    }
  }, [user, navigate]);

  const handleVetChange = (e) => {
    setVetForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOwnerChange = (e) => {
    setOwnerForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleVetRegister = async (e) => {
    e.preventDefault();
    try {
      await registerVet(vetForm);
      setVetMessage("Vet registration successful!");
    } catch (error) {
      setVetMessage(
        "Vet registration failed. " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  const handleOwnerRegister = async (e) => {
    e.preventDefault();
    try {
      await registerOwner(ownerForm);
      setOwnerMessage("Owner registration successful!");
    } catch (error) {
      setOwnerMessage(
        "Owner registration failed. " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  return (
    <div style={{ display: "flex", gap: "50px", justifyContent: "center" }}>
      <div>
        <h2>Vet Registration</h2>
        <form onSubmit={handleVetRegister}>
          <input
            name="fullName"
            placeholder="Full Name"
            value={vetForm.fullName}
            onChange={handleVetChange}
            required
          />
          <br />
          <input
            name="specialization"
            placeholder="Specialization"
            value={vetForm.specialization}
            onChange={handleVetChange}
            required
          />
          <br />
          <input
            name="phoneNumber"
            placeholder="Phone Number"
            value={vetForm.phoneNumber}
            onChange={handleVetChange}
            required
          />
          <br />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={vetForm.email}
            onChange={handleVetChange}
            required
          />
          <br />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={vetForm.password}
            onChange={handleVetChange}
            required
          />
          <br />
          <button type="submit">Register</button>
        </form>
        <p>{vetMessage}</p>
      </div>

      <div>
        <h2>Pet Owner Registration</h2>
        <form onSubmit={handleOwnerRegister}>
          <input
            name="fullName"
            placeholder="Full Name"
            value={ownerForm.fullName}
            onChange={handleOwnerChange}
            required
          />
          <br />
          <input
            name="phoneNumber"
            placeholder="Phone Number"
            value={ownerForm.phoneNumber}
            onChange={handleOwnerChange}
            required
          />
          <br />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={ownerForm.email}
            onChange={handleOwnerChange}
            required
          />
          <br />
          <input
            name="address"
            placeholder="Address"
            value={ownerForm.address}
            onChange={handleOwnerChange}
            required
          />
          <br />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={ownerForm.password}
            onChange={handleOwnerChange}
            required
          />
          <br />
          <button type="submit">Register</button>
        </form>
        <p>{ownerMessage}</p>
      </div>

      <div style={{ position: "absolute", marginTop: "350px" }}>
        <button onClick={() => navigate("/login")}>Back to Login</button>
      </div>
    </div>
  );
}

export default Register;
