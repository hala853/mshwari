import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./templates/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import ChatPage from "./pages/ChatPage";
import NotificationsPage from "./pages/NotificationsPage";
import ServiceRequestPage from "./pages/ServiceRequestPage";
import PaymentPage from "./pages/PaymentPage";
import ClientOrdersPage from "./pages/ClientOrdersPage";
import ClientProfilePage from "./pages/ClientProfilePage";
import CaptainProfilePage from "./pages/CaptainProfilePage";
import JobBoardPage from "./pages/JobBoardPage";
import ActiveTaskPage from "./pages/ActiveTaskPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import SupportPage from "./pages/SupportPage";
import LiveSupportPage from "./pages/LiveSupportPage";
import LiveAdminPage from "./pages/LiveAdminPage";
import { USE_MOCK } from "./api";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="auth" element={<AuthPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="chat" element={<ChatPage />} />
          <Route path="support" element={USE_MOCK ? <SupportPage /> : <LiveSupportPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>
        <Route element={<ProtectedRoute role="admin" />}><Route path="admin" element={USE_MOCK ? <AdminDashboardPage /> : <LiveAdminPage />} /></Route>
        <Route element={<ProtectedRoute role="client" />}>
          <Route path="captain/apply" element={<CaptainProfilePage />} />
          <Route path="client/request" element={<ServiceRequestPage />} />
          <Route path="client/payment" element={<PaymentPage />} />
          <Route path="client/orders" element={<ClientOrdersPage />} />
          <Route path="client/profile" element={<ClientProfilePage />} />
        </Route>
        <Route element={<ProtectedRoute role="captain" />}>
          <Route path="captain/jobs" element={<JobBoardPage />} />
          <Route path="captain/task" element={<ActiveTaskPage />} />
          <Route path="captain/profile" element={<CaptainProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
