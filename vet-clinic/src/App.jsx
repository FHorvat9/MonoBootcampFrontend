import "./Global.css";
import PetPage from "./PetPage";
import PetOwner from "./PetOwner";
import VisitPage from "./VisitPage";
import Login from "./Login";
import Register from "./Register";
import { Route, Routes, Navigate } from "react-router-dom";

function App() {
  const vet = sessionStorage.getItem("vet");
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/Pet" element={<PetPage />} />
      <Route path="/Owner" element={<PetOwner />} />
      <Route path="/Visit/:vetId" element={<VisitPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;
