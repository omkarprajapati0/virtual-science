import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import AppLayout from "../layouts/AppLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";

const SubjectsPage = lazy(() => import("./pages/SubjectsPage.jsx"));
const ProgressPage = lazy(() => import("./pages/ProgressPage.jsx"));
const AssessmentPage = lazy(() => import("./pages/AssessmentPage.jsx"));
const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const RegisterPage = lazy(() => import("./pages/RegisterPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const VirtualLabPage = lazy(() => import("./pages/VirtualLabPage.jsx"));
const SciencePracticalPage = lazy(() => import("./pages/SciencePracticalPage.jsx"));
const ElectronicsProjectPage = lazy(() => import("./pages/ElectronicsProjectPage.jsx"));
const ElectronicsBenchPage = lazy(() => import("./pages/ElectronicsBenchPage.jsx"));
const EngineeringProjectPage = lazy(() => import("./pages/EngineeringProjectPage.jsx"));
const SimplePendulumPage = lazy(() => import("./pages/SimplePendulumPage.jsx"));
const OhmsLawPage = lazy(() => import("./pages/OhmsLawPage.jsx"));
const RefractionPage = lazy(() => import("./pages/RefractionPage.jsx"));
const TitrationPage = lazy(() => import("./pages/TitrationPage.jsx"));
const QuizPage = lazy(() => import("./pages/QuizPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
export default function App() {
  return (
    <Suspense
      fallback={
        <main className="route-loading" role="status" aria-live="polite">
          Loading Virtual Science Lab…
        </main>
      }
    >
      <Routes>
        <Route element={<AppLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="quiz/:experimentId" element={<QuizPage />} />
          <Route path="subjects" element={<SubjectsPage />} />
          <Route path="subjects/:courseId" element={<SubjectsPage />} />
          <Route path="subjects/:courseId/:topicId" element={<SubjectsPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="assessment/:courseId/:kind" element={<AssessmentPage />} />
          <Route path="assessment/:courseId/:kind/:topicId" element={<AssessmentPage />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="admin" element={<AdminPage />} />
        </Route>
        <Route path="virtual-lab" element={<VirtualLabPage />} />
        <Route path="virtual-lab/activity/:activityId" element={<SciencePracticalPage />} />
        <Route path="virtual-lab/electronics/:projectId" element={<ElectronicsProjectPage />} />
        <Route path="virtual-lab/electronics-bench/:experimentId" element={<ElectronicsBenchPage />} />
        <Route path="virtual-lab/engineering/:projectId" element={<EngineeringProjectPage />} />
        <Route path="virtual-lab/pendulum" element={<SimplePendulumPage />} />
        <Route path="virtual-lab/ohms-law" element={<OhmsLawPage />} />
        <Route path="virtual-lab/refraction" element={<RefractionPage />} />
        <Route path="virtual-lab/titration" element={<TitrationPage />} />
        <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
