import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Customers from "./pages/Customers";
import Employees from "./pages/Employees";
import Calendar from "./pages/Calendar"; // Changed from CalendarPage
import Settings from "./pages/Settings";
import CustomerDetail from "./pages/CustomerDetail";
import ProjectDetail from "./pages/ProjectDetail";
import NotFound from "./pages/NotFound";
import AdminPanel from "./pages/AdminPanel";
import Login from "./pages/Login";
import PhotoUpload from "./pages/PhotoUpload";
import { RoleGuard } from "./components/auth/RoleGuard";
import { AuthGuard } from "./components/auth/AuthGuard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Employee Route - Outside MainLayout */}
          <Route
            path="/photo-upload"
            element={
              <AuthGuard>
                <RoleGuard allowed={["employee"]}>
                  <PhotoUpload />
                </RoleGuard>
              </AuthGuard>
            }
          />

          <Route
            path="/"
            element={
              <AuthGuard>
                <MainLayout />
              </AuthGuard>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="customers" element={<Customers />} />
            <Route path="customers/:id" element={<CustomerDetail />} />
            <Route path="employees" element={<Employees />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="settings" element={<Settings />} />
            {/* PhotoUpload route moved outside MainLayout */}
            <Route
              path="admin"
              element={
                <RoleGuard allowed={["admin"]}>
                  <AdminPanel />
                </RoleGuard>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
