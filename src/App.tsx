import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import Products from "./pages/Products";
import ProductView from "./pages/ProductView";
import ProductForm from "./pages/ProductForm";
import Offers from "./pages/Offers";
import OfferForm from "./pages/OfferForm";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Transactions from "./pages/Transactions";
import Professionals from "./pages/Professionals";
import ProfessionalDetail from "./pages/ProfessionalDetail";
import Cities from "./pages/Cities";
import Reviews from "./pages/Reviews";
import Users from "./pages/Users";
import Parts from "./pages/Parts";
import Withdrawals from "./pages/Withdrawals";
import Personalization from "./pages/Personalization";
import ServiceAvailability from "./pages/ServiceAvailability";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductView />} />
          <Route path="/products/new" element={<ProductForm />} />
          <Route path="/products/edit/:id" element={<ProductForm />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/offers/new" element={<OfferForm />} />
          <Route path="/offers/:id/edit" element={<OfferForm />} />
          <Route path="/personalization" element={<Personalization />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/professionals" element={<Professionals />} />
          <Route path="/professionals/:id" element={<ProfessionalDetail />} />
          <Route path="/professionals/new" element={<Navigate to="/professionals" replace />} />
          <Route path="/professionals/:id/edit" element={<Navigate to="/professionals" replace />} />
          <Route path="/cities" element={<Cities />} />
          <Route path="/service-availability" element={<ServiceAvailability />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/users" element={<Users />} />
          <Route path="/parts" element={<Parts />} />
          <Route path="/withdrawals" element={<Withdrawals />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
