import React, { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { ReportItem } from "./pages/ReportItem";
import { BrowseItems } from "./pages/BrowseItems";
import { ClaimsPage } from "./pages/ClaimsPage";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import AdminNavbar from "./AdminDashboard/Navbar";
import Contact from "./pages/Contact";

import { ManageClaims } from "./AdminDashboard/ManageClaims";
import { ManageItems } from "./AdminDashboard/ManageItems";
import ItemDetails from "./AdminDashboard/ItemDetails";
import { Navbar } from "@/components/Navbar";
import AdminLogin from "./pages/AdminLogin";
import AdminHome from "./AdminDashboard/AdminHome";
import UserAccounts from "./AdminDashboard/UserAccounts";
import ProfilePage from "./pages/ProfilePage";
import { hasAdminSession } from "./lib/adminFetch";

const queryClient = new QueryClient();

function AdminRoute({ children }) {
  return hasAdminSession() ? children : <Navigate to="/adminlogin" replace />;
}

const App = () => {
  const [isAdmin, setIsAdmin] = useState(() => hasAdminSession());

  useEffect(() => {
    const syncAdminSession = () => setIsAdmin(hasAdminSession());
    window.addEventListener("admin-session-change", syncAdminSession);
    return () => window.removeEventListener("admin-session-change", syncAdminSession);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="nexus-theme">
        <TooltipProvider>
          <AuthProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              {isAdmin ? <AdminNavbar /> : <Navbar />}
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/report" element={<ReportItem />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/browse" element={<BrowseItems />} />
                <Route path="/claims" element={<ClaimsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/adminlogin" element={isAdmin ? <Navigate to="/admin" replace /> : <AdminLogin />} />
                <Route path="/admin" element={<AdminRoute><AdminHome /></AdminRoute>} />
                <Route path="/admin/claims" element={<AdminRoute><ManageClaims /></AdminRoute>} />
                <Route path="/admin/items" element={<AdminRoute><ManageItems /></AdminRoute>} />
                <Route path="/admin/items/:id" element={<AdminRoute><ItemDetails /></AdminRoute>} />
                <Route path="/admin/accounts" element={<AdminRoute><UserAccounts /></AdminRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
