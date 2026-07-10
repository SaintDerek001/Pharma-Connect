import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppLayout } from "@/components/layout/app-layout";
import { ThemeProvider } from "@/lib/theme-provider";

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

const queryClient = new QueryClient();

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/chat" component={Chat} />
        <Route path="/medicines" component={Medicines} />
        <Route path="/medicines/:id" component={MedicineDetail} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/prescriptions" component={Prescriptions} />
        <Route path="/orders" component={Orders} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/reminders" component={Reminders} />
        <Route path="/interactions" component={Interactions} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:id" component={BlogDetail} />
        <Route path="/users" component={Users} />
        <Route path="/categories" component={Categories} />
        <Route path="/symptom-checker" component={SymptomChecker} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
