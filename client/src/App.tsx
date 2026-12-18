import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute, AdminRoute } from "@/lib/protected-route";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing-page/landing-page-new";
import AuthPage from "@/pages/auth-page";
import DashboardPage from "@/pages/dashboard-page";
import OffersPage from "@/pages/offers-page";
import RequestsPage from "@/pages/requests-page";
import CommunityPage from "@/pages/community-page";
import BartersPage from "@/pages/barters-page";
import ProfilePage from "@/pages/profile-page";
import AdminPage from "@/pages/admin-page";
import MatchesPage from "@/pages/matches-page";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/app" component={DashboardPage} />
      <ProtectedRoute path="/app/offers" component={OffersPage} />
      <ProtectedRoute path="/app/offers/new" component={OffersPage} />
      <ProtectedRoute path="/app/requests" component={RequestsPage} />
      <ProtectedRoute path="/app/requests/new" component={RequestsPage} />
      <ProtectedRoute path="/app/community" component={CommunityPage} />
      <ProtectedRoute path="/app/barters" component={BartersPage} />
      <ProtectedRoute path="/app/barters/:id" component={BartersPage} />
      <ProtectedRoute path="/app/profile" component={ProfilePage} />
      <ProtectedRoute path="/app/matches" component={MatchesPage} />
      <AdminRoute path="/app/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
