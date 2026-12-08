import React, { useState, useEffect, useCallback, useMemo, Component, lazy, Suspense } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Outlet, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { Toaster } from "./components/ui/toaster";
import { ArrowUp, ShieldCheck, FileText } from "lucide-react";
import HomePage from "./pages/HomePage";
import { ContentProvider } from "./lib/ContentContext";
import ThemeVars from "./components/ThemeVars";
import AdminAccessHotkey from "./components/AdminAccessHotkey";
import { getAdminPath } from "./lib/api";

const FeesPage = lazy(() => import("./pages/FeesPage"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const CareersPage = lazy(() => import("./pages/CareersPage"));
const TransportPage = lazy(() => import("./pages/TransportPage"));
const PolicyPage = lazy(() => import("./pages/PolicyPage"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

const PageFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-[#fbfaf6] text-[#0a3d29] text-sm font-medium">
    Loading...
  </div>
);

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application Error Caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fbfaf6] flex flex-col items-center justify-center p-6 text-center text-[#0a3d29]">
          <h2 className="font-display text-2xl font-bold mb-3">Something went wrong</h2>
          <p className="text-sm text-[#1c2a24]/70 mb-6 max-w-md">
            We encountered a temporary rendering issue. Please refresh or return to the home page.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false });
              window.location.href = "/";
            }}
            className="px-6 py-2.5 rounded-full bg-[#0a5f3d] text-[#fff9e6] font-semibold text-sm hover:bg-[#084a30] transition"
          >
            Reload Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const PublicLayout = () => {
  const [showTop, setShowTop] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const triggerEnquiryFocus = useCallback(() => {
    const form = document.getElementById("enquiry-form") || document.getElementById("contact");
    if (form) {
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      form.classList.add("ring-4", "ring-[#c99f3b]", "transition-all", "duration-500");
      setTimeout(() => {
        form.classList.remove("ring-4", "ring-[#c99f3b]");
      }, 2500);
      const firstInput = form.querySelector("input");
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 350);
      }
    }
  }, []);

  useEffect(() => {
    if (location.hash === "#contact" || location.hash === "#enquiry" || location.hash === "#admissions") {
      setTimeout(triggerEnquiryFocus, 150);
    } else if (location.hash) {
      setTimeout(() => {
        const el = document.getElementById(location.hash.replace("#", ""));
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.hash, triggerEnquiryFocus]);

  const scrollToEnquiry = useCallback(() => {
    if (location.pathname !== "/") {
      navigate("/#contact");
      setTimeout(triggerEnquiryFocus, 300);
    } else {
      triggerEnquiryFocus();
    }
  }, [location.pathname, navigate, triggerEnquiryFocus]);

  const outletCtx = useMemo(() => ({ scrollToEnquiry }), [scrollToEnquiry]);

  return (
    <>
      <Navbar onEnquiry={scrollToEnquiry} />
      <Outlet context={outletCtx} />
      <Footer />
      <AdminAccessHotkey />
      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-8 right-8 z-50 w-12 h-12 rounded-full bg-[#0a5f3d] hover:bg-[#084a30] text-[#fff9e6] flex items-center justify-center shadow-2xl shadow-[#0a3d29]/40 transition-all"
          aria-label="Back to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </>
  );
};

const HomePageWrapper = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const scrollToEnquiry = () => {
    const el = document.getElementById("enquiry-form") || document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-4", "ring-[#c99f3b]", "transition-all", "duration-500");
      setTimeout(() => el.classList.remove("ring-4", "ring-[#c99f3b]"), 2500);
      const input = el.querySelector("input");
      if (input) setTimeout(() => input.focus(), 350);
    }
  };
  return <HomePage onEnquiry={scrollToEnquiry} />;
};

function App() {
  const adminPath = getAdminPath();

  return (
    <ErrorBoundary>
      <div className="App">
        <ContentProvider>
          <ThemeVars />
          <BrowserRouter>
            <Suspense fallback={<PageFallback />}>
              <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePageWrapper />} />
                <Route path="/apply" element={<Navigate to="/#contact" replace />} />
                <Route path="/admissions" element={<Navigate to="/#contact" replace />} />
                <Route path="/enquiry" element={<Navigate to="/#contact" replace />} />
                <Route path="/fees" element={<FeesPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/careers" element={<CareersPage />} />
                <Route path="/transport" element={<TransportPage />} />
                <Route path="/privacy" element={<PolicyPage sectionKey="privacy_policy" fallbackTitle="Privacy Policy" Icon={ShieldCheck} />} />
                <Route path="/terms" element={<PolicyPage sectionKey="terms_of_use" fallbackTitle="Terms of Use" Icon={FileText} />} />
              </Route>

              {/* Obscure Admin URL Routes (Protected, No Public Discovery) */}
              <Route path={`${adminPath}/login`} element={<AdminLogin />} />
              <Route path={adminPath} element={<AdminDashboard />} />

              {/* Strictly block /admin and /admin/* with 404 Not Found */}
              <Route path="/admin" element={<NotFoundPage />} />
              <Route path="/admin/*" element={<NotFoundPage />} />

              {/* Fallback 404 for any other undefined path */}
              <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ContentProvider>
        <Toaster />
      </div>
    </ErrorBoundary>
  );
}

export default App;
