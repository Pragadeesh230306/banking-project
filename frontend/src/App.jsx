import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MyAccount from "./pages/MyAccount";
import AddBeneficiary from "./pages/AddBeneficiary";
import Transfer from "./pages/Transfer";
import MiniStatement from "./pages/MiniStatement";
import Loans from "./pages/Loans";
import AdminPanel from "./pages/AdminPanel";

function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role");
  if (!token) return <Navigate to="/" />;
  if (role && userRole !== role) return <Navigate to="/dashboard" />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/myaccount" element={<ProtectedRoute><MyAccount /></ProtectedRoute>} />
        <Route path="/addbeneficiary" element={<ProtectedRoute><AddBeneficiary /></ProtectedRoute>} />
        <Route path="/transfer" element={<ProtectedRoute><Transfer /></ProtectedRoute>} />
        <Route path="/ministatement" element={<ProtectedRoute><MiniStatement /></ProtectedRoute>} />
        <Route path="/loans" element={<ProtectedRoute><Loans /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute role="EMPLOYEE"><AdminPanel /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
