import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

/* Layouts */
import PublicLayout    from './components/layout/PublicLayout.jsx';
import AdminLayout     from './components/layout/AdminLayout.jsx';
import ProtectedRoute  from './components/layout/ProtectedRoute.jsx';

/* Public pages */
import Home          from './pages/public/Home.jsx';
import About         from './pages/public/About.jsx';
import Projects      from './pages/public/Projects.jsx';
import ProjectDetail from './pages/public/ProjectDetail.jsx';
import Events        from './pages/public/Events.jsx';
import EventDetail   from './pages/public/EventDetail.jsx';
import Members       from './pages/public/Members.jsx';
import Contact       from './pages/public/Contact.jsx';

/* Admin pages */
import AdminLogin          from './pages/admin/Login.jsx';
import Dashboard           from './pages/admin/Dashboard.jsx';
import EventsManager       from './pages/admin/EventsManager.jsx';
import ProjectsManager     from './pages/admin/ProjectsManager.jsx';
import MembersManager      from './pages/admin/MembersManager.jsx';
import ContactSubmissions  from './pages/admin/ContactSubmissions.jsx';
import Gallery             from './pages/admin/Gallery.jsx';
import SiteSettings        from './pages/admin/SiteSettings.jsx';

/* ── 404 fallback ── */
function NotFound() {
  return (
    <div className="section-container py-32 text-center">
      <p className="text-7xl font-bold text-[var(--color-ags-light)]">404</p>
      <h1 className="section-title mt-4">Page Not Found</h1>
      <p className="section-subtitle mx-auto">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <a href="/" className="btn-primary mt-8 inline-flex">Go Home</a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
        <Routes>

          {/* ── Public site ── */}
          <Route element={<PublicLayout />}>
            <Route path="/"              element={<Home />} />
            <Route path="/about"         element={<About />} />
            <Route path="/projects"      element={<Projects />} />
            <Route path="/projects/:id"  element={<ProjectDetail />} />
            <Route path="/events"        element={<Events />} />
            <Route path="/events/:id"    element={<EventDetail />} />
            <Route path="/members"       element={<Members />} />
            <Route path="/contact"       element={<Contact />} />
          </Route>

          {/* ── Admin login (no layout wrapper) ── */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* ── Protected admin area ── */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index               element={<Dashboard />} />
            <Route path="events"       element={<EventsManager />} />
            <Route path="projects"     element={<ProjectsManager />} />
            <Route path="members"      element={<MembersManager />} />
            <Route path="contact"      element={<ContactSubmissions />} />
            <Route path="gallery"      element={<Gallery />} />
            <Route path="settings"     element={<SiteSettings />} />
          </Route>

          {/* ── Catch-all ── */}
          <Route path="*" element={<NotFound />} />

        </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
