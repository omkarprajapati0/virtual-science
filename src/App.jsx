import { Route, Routes } from "react-router-dom";
import AppLayout from "../layouts/AppLayout.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import VirtualLabPage from "./pages/VirtualLabPage.jsx";
import SimplePendulumPage from "./pages/SimplePendulumPage.jsx";
import OhmsLawPage from "./pages/OhmsLawPage.jsx";
import RefractionPage from "./pages/RefractionPage.jsx";
import TitrationPage from "./pages/TitrationPage.jsx";
import QuizPage from "./pages/QuizPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="admin" element={<AdminPage />} />
        </Route>
        <Route path="virtual-lab" element={<VirtualLabPage />} />
        <Route path="virtual-lab/pendulum" element={<SimplePendulumPage />} />
        <Route path="virtual-lab/ohms-law" element={<OhmsLawPage />} />
        <Route path="virtual-lab/refraction" element={<RefractionPage />} />
        <Route path="virtual-lab/titration" element={<TitrationPage />} />
        <Route path="quiz/:experimentId" element={<QuizPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
