// All the pages of CampusJai and their addresses.
import { Routes, Route } from "react-router-dom";
import Background from "./components/Background.jsx";
import Navbar from "./components/Navbar.jsx";
import RequireLogin from "./components/RequireLogin.jsx";
import VerifyEmailBanner from "./components/VerifyEmailBanner.jsx";
import { useTheme } from "./lib/theme.js";

import AllEvents from "./pages/AllEvents.jsx";
import MyEvents from "./pages/MyEvents.jsx";
import EventDetails from "./pages/EventDetails.jsx";
import CreateEvent from "./pages/CreateEvent.jsx";
import EditEvent from "./pages/EditEvent.jsx";
import Analytics from "./pages/Analytics.jsx";
import UniversityDashboard from "./pages/UniversityDashboard.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import Admin from "./pages/Admin.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <Background />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <VerifyEmailBanner />
      <Routes>
        <Route path="/" element={<AllEvents />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/events/new" element={<RequireLogin><CreateEvent /></RequireLogin>} />
        <Route path="/events/:id/edit" element={<RequireLogin><EditEvent /></RequireLogin>} />
        <Route path="/events/:id/analytics" element={<RequireLogin><Analytics /></RequireLogin>} />
        <Route path="/my-events" element={<RequireLogin><MyEvents /></RequireLogin>} />
        <Route path="/university" element={<RequireLogin><UniversityDashboard /></RequireLogin>} />
        <Route path="/admin" element={<RequireLogin adminOnly><Admin /></RequireLogin>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
