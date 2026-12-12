import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Package,
  Search,
  MessageSquare,
  ArrowRight,
  Plus,
  Users,
  TrendingUp,
  Clock,
  Sparkles,
  LogOut,
} from "lucide-react";
import type { Offer, Request, BarterProposal } from "@shared/schema";

interface MatchSummary {
  totalMatches: number;
  mutualMatches: number;
  topCategories: string[];
}

function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  href 
}: { 
  title: string; 
  value: number | string; 
  description: string; 
  icon: React.ElementType;
  href: string;
}) {
  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-4">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-foreground">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
        <Link href={href}>
          <Button variant="ghost" size="sm" className="mt-3 -ml-2 text-primary">
            View all <ArrowRight className="ml-1 h-3 w-3" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const statusStyles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    ACCEPTED: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
    DECLINED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    COMPLETED: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    CANCELLED: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
  };

  return (
    <Badge className={`${statusStyles[status] || statusStyles.PENDING} border-0`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}

function RecentProposalCard({ 
  proposal, 
  userId 
}: { 
  proposal: BarterProposal & { 
    initiator?: { name: string }; 
    recipient?: { name: string };
    initiatorOffer?: { title: string };
    recipientOffer?: { title: string };
  }; 
  userId: number;
}) {
  const isInitiator = proposal.initiatorId === userId;
  const otherParty = isInitiator ? proposal.recipient?.name : proposal.initiator?.name;
  const myItem = isInitiator ? proposal.initiatorOffer?.title : proposal.recipientOffer?.title;
  const theirItem = isInitiator ? proposal.recipientOffer?.title : proposal.initiatorOffer?.title;

  return (
    <Link href={`/app/barters/${proposal.id}`}>
      <Card className="hover-elevate cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status={proposal.status} />
                <span className="text-xs text-muted-foreground">
                  {isInitiator ? "You proposed" : "Proposed to you"}
                </span>
              </div>
              <p className="text-sm font-medium text-foreground truncate">
                {myItem || "Your offer"} ↔ {theirItem || "Their offer"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                with {otherParty || "Unknown"}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logoutMutation } = useAuth();

  const { data: offers = [], isLoading: offersLoading } = useQuery<Offer[]>({
    queryKey: ["/api/offers"],
  });

  const { data: requests = [], isLoading: requestsLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
  });

  const { data: proposals = [], isLoading: proposalsLoading } = useQuery<(BarterProposal & {
    initiator?: { name: string };
    recipient?: { name: string };
    initiatorOffer?: { title: string };
    recipientOffer?: { title: string };
  })[]>({
    queryKey: ["/api/barter-proposals"],
  });

  const { data: matchSummary } = useQuery<MatchSummary>({
    queryKey: ["/api/matches/summary"],
    staleTime: 5 * 60 * 1000,
  });

  const isLoading = offersLoading || requestsLoading;

  const activeOffers = offers.filter(o => o.active);
  const activeRequests = requests.filter(r => r.active);
  const pendingProposals = proposals.filter(p => p.status === "PENDING");
  const recentProposals = [...proposals]
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    .slice(0, 5);

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">
              Welcome back, {user?.name?.split(' ')[0]}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening in your barter community
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="shrink-0"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                title="Active Offers"
                value={activeOffers.length}
                description="Services you're offering"
                icon={Package}
                href="/app/offers"
              />
              <StatCard
                title="Active Requests"
                value={activeRequests.length}
                description="Services you need"
                icon={Search}
                href="/app/requests"
              />
              <StatCard
                title="Open Proposals"
                value={pendingProposals.length}
                description="Awaiting response"
                icon={MessageSquare}
                href="/app/barters"
              />
              <StatCard
                title="Total Barters"
                value={proposals.length}
                description="All time exchanges"
                icon={TrendingUp}
                href="/app/barters"
              />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <CardTitle className="text-lg">Recent Barter Activity</CardTitle>
                        <CardDescription>Your latest proposals and exchanges</CardDescription>
                      </div>
                      <Link href="/app/barters">
                        <Button variant="outline" size="sm">
                          View All
                        </Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {proposalsLoading ? (
                      <div className="space-y-3">
                        {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
                      </div>
                    ) : recentProposals.length === 0 ? (
                      <div className="text-center py-8">
                        <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                        <h3 className="font-medium text-foreground mb-1">No barter proposals yet</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Start by browsing the community and proposing your first barter
                        </p>
                        <Link href="/app/community">
                          <Button>
                            <Users className="mr-2 h-4 w-4" />
                            Browse Community
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {recentProposals.map((proposal) => (
                          <RecentProposalCard
                            key={proposal.id}
                            proposal={proposal}
                            userId={user!.id}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Actions</CardTitle>
                    <CardDescription>Common tasks to get you started</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Link href="/app/offers/new" className="block">
                      <Button variant="outline" className="w-full justify-start" data-testid="button-create-offer">
                        <Plus className="mr-2 h-4 w-4" />
                        Create an Offer
                      </Button>
                    </Link>
                    <Link href="/app/requests/new" className="block">
                      <Button variant="outline" className="w-full justify-start" data-testid="button-create-request">
                        <Plus className="mr-2 h-4 w-4" />
                        Create a Request
                      </Button>
                    </Link>
                    <Link href="/app/community" className="block">
                      <Button variant="outline" className="w-full justify-start" data-testid="button-browse-community">
                        <Users className="mr-2 h-4 w-4" />
                        Browse Community
                      </Button>
                    </Link>
                  </CardContent>
                </Card>

                {matchSummary && matchSummary.totalMatches > 0 && (
                  <Card className="border-primary/20 bg-primary/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-primary" />
                        Match Suggestions
                      </CardTitle>
                      <CardDescription>Based on your offers and requests</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Total Matches</span>
                          <span className="font-semibold text-foreground" data-testid="text-dashboard-total-matches">{matchSummary.totalMatches}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Mutual Matches</span>
                          <span className="font-semibold text-green-600 dark:text-green-400" data-testid="text-dashboard-mutual-matches">{matchSummary.mutualMatches}</span>
                        </div>
                        {matchSummary.topCategories.length > 0 && (
                          <div>
                            <span className="text-sm text-muted-foreground block mb-1">Top Categories</span>
                            <div className="flex flex-wrap gap-1">
                              {matchSummary.topCategories.map((cat) => (
                                <Badge key={cat} variant="secondary" className="text-xs">{cat}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        <Link href="/app/matches" className="block pt-2">
                          <Button className="w-full" data-testid="button-view-matches">
                            <Sparkles className="mr-2 h-4 w-4" />
                            View All Matches
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Pro Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 text-sm text-muted-foreground">
                      <li className="flex gap-2">
                        <span className="text-primary font-bold">1.</span>
                        Complete your profile to build trust with other members
                      </li>
                      <li className="flex gap-2">
                        <span className="text-primary font-bold">2.</span>
                        Be specific about what you offer and what you need
                      </li>
                      <li className="flex gap-2">
                        <span className="text-primary font-bold">3.</span>
                        Respond to proposals promptly to keep momentum
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
