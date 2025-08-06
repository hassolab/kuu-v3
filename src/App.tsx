import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { AdminLayout } from "./components/layout/AdminLayout";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import BrandSystems from "./pages/BrandSystems";
import CreateBrandSystem from "./pages/CreateBrandSystem";
import ViewBrandSystem from "./pages/ViewBrandSystem";
import ImageAnalysis from "./pages/ImageAnalysis";
import AnalysisResult from "./pages/AnalysisResult";
import AnalysisResults from "./pages/AnalysisResults";
import StyleLibrary from "./pages/StyleLibrary";
import AJCPEditor from "./pages/AJCPEditor";
import ImageGallery from "./pages/ImageGallery";
import AIGeneration from "./pages/AIGeneration";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminFinances from "./pages/AdminFinances";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminConfig from "./pages/AdminConfig";
import Profile from "./pages/Profile";
import EmailVerification from "./pages/EmailVerification";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/email-verification" element={<EmailVerification />} />
          
          {/* Protected routes with layout */}
          <Route path="/" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="brand-systems" element={<BrandSystems />} />
            <Route path="brand-systems/create" element={<CreateBrandSystem />} />
            <Route path="brand-systems/:id" element={<ViewBrandSystem />} />
            <Route path="brand-systems/edit/:id" element={<CreateBrandSystem />} />
            <Route path="image-analysis" element={<ImageAnalysis />} />
            <Route path="analysis-result" element={<AnalysisResult />} />
            <Route path="analysis-result/:analysisId" element={<AnalysisResults />} />
            <Route path="analysis-result/:analysisId/details" element={<AnalysisResult />} />
            <Route path="style-library" element={<StyleLibrary />} />
            <Route path="ajcp-editor" element={<AJCPEditor />} />
            <Route path="image-gallery" element={<ImageGallery />} />
            <Route path="ai-generation" element={<AIGeneration />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          
          {/* Admin routes with admin layout */}
          <Route path="/" element={
            <ProtectedRoute requireAdmin={true}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route path="admin-dashboard" element={<AdminDashboard />} />
            <Route path="admin-users" element={<AdminUsers />} />
            <Route path="admin-finances" element={<AdminFinances />} />
            <Route path="admin-analytics" element={<AdminAnalytics />} />
            <Route path="admin-config" element={<AdminConfig />} />
          </Route>
          
          {/* Catch-all route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
