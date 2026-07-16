import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppLayout } from "@/components/layout/app-layout";
import { ThemeProvider } from "@/lib/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth-context";

import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import ForgotPassword from "@/pages/forgot-password";
import Dashboard from "@/pages/dashboard";
import Medicines from "@/pages/medicines";
import MedicineDetail from "@/pages/medicine-detail";
import Inventory from "@/pages/inventory";
import Prescriptions from "@/pages/prescriptions";
import Orders from "@/pages/orders";
import Analytics from "@/pages/analytics";
import Reminders from "@/pages/reminders";
import Interactions from "@/pages/interactions";
import Blog from "@/pages/blog";
import BlogDetail from "@/pages/blog-detail";
import Users from "@/pages/users";
import Categories from "@/pages/categories";
import Chat from "@/pages/chat";
import SymptomChecker from "@/pages/symptom-checker";
import MedicineCompare from "@/pages/medicine-compare";
import DosageCalculator from "@/pages/dosage-calculator";
import BmiCalculator from "@/pages/bmi-calculator";
import BloodPressureTracker from "@/pages/blood-pressure-tracker";
import BloodSugarTracker from "@/pages/blood-sugar-tracker";
import PregnancySafety from "@/pages/pregnancy-safety";
import DrugSummarizer from "@/pages/drug-summarizer";
import MedicineIdentifier from "@/pages/medicine-identifier";

const queryClient = new QueryClient();

function PortalRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return (
    <AppLayout>
      <Switch>
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/chat" component={Chat} />
        <Route path="/medicines" component={Medicines} />
        <Route path="/medicines/:id" component={MedicineDetail} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/prescriptions" component={Prescriptions} />
        <Route path="/orders" component={Orders} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/reminders" component={Reminders} />
        <Route path="/interactions" component={Interactions} />
        <Route path="/symptom-checker" component={SymptomChecker} />
        <Route path="/compare" component={MedicineCompare} />
        <Route path="/dosage-calculator" component={DosageCalculator} />
        <Route path="/bmi-calculator" component={BmiCalculator} />
        <Route path="/bp-tracker" component={BloodPressureTracker} />
        <Route path="/blood-sugar-tracker" component={BloodSugarTracker} />
        <Route path="/pregnancy-safety" component={PregnancySafety} />
        <Route path="/drug-summarizer" component={DrugSummarizer} />
        <Route path="/medicine-identifier" component={MedicineIdentifier} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:id" component={BlogDetail} />
        <Route path="/users" component={Users} />
        <Route path="/categories" component={Categories} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route>
        <PortalRouter />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AuthProvider>
              <Router />
            </AuthProvider>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
