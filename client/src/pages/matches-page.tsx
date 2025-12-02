import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, Sparkles, ArrowRight, MapPin, RefreshCcw, Users, Target, Zap, Link as LinkIcon } from "lucide-react";
import { Link } from "wouter";
import { UserRatingDisplay } from "@/components/review-dialog";

interface BarterMatch {
  type: "offer-to-request" | "request-to-offer" | "mutual";
  myItem: {
    id: number;
    title: string;
    category: string;
    type: "offer" | "request";
  };
  theirItem: {
    id: number;
    title: string;
    category: string;
    type: "offer" | "request";
  };
  user: {
    id: number;
    name: string;
    role: string | null;
    city: string | null;
    country: string | null;
  };
  score: number;
  reasons: string[];
}

interface MatchSummary {
  totalMatches: number;
  mutualMatches: number;
  topCategories: string[];
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getMatchTypeColor(type: BarterMatch["type"]) {
  switch (type) {
    case "mutual":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
    case "offer-to-request":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100";
    case "request-to-offer":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100";
    default:
      return "";
  }
}

function getMatchTypeLabel(type: BarterMatch["type"]) {
  switch (type) {
    case "mutual":
      return "Mutual Match";
    case "offer-to-request":
      return "Your Offer Matches";
    case "request-to-offer":
      return "Your Request Matches";
    default:
      return "";
  }
}

function getMatchScoreColor(score: number) {
  if (score >= 60) return "text-green-600 dark:text-green-400";
  if (score >= 40) return "text-yellow-600 dark:text-yellow-400";
  return "text-gray-600 dark:text-gray-400";
}

function MatchCard({ match }: { match: BarterMatch }) {
  const location = [match.user.city, match.user.country].filter(Boolean).join(", ");
  
  return (
    <Card className="hover-elevate transition-all">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary">
                {getInitials(match.user.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base">{match.user.name}</CardTitle>
              <CardDescription className="text-sm">
                {match.user.role || "Member"}
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge className={getMatchTypeColor(match.type)}>
              {getMatchTypeLabel(match.type)}
            </Badge>
            <span className={`text-sm font-medium ${getMatchScoreColor(match.score)}`} data-testid={`text-match-score-${match.user.id}`}>
              {match.score}% match
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm">
          {location && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>{location}</span>
            </div>
          )}
          <UserRatingDisplay userId={match.user.id} />
        </div>
        
        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
          <div className="flex-1 text-center">
            <p className="text-xs text-muted-foreground mb-1">Your {match.myItem.type}</p>
            <p className="text-sm font-medium">{match.myItem.title}</p>
            <Badge variant="outline" className="mt-1 text-xs">{match.myItem.category}</Badge>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <div className="flex-1 text-center">
            <p className="text-xs text-muted-foreground mb-1">Their {match.theirItem.type}</p>
            <p className="text-sm font-medium">{match.theirItem.title}</p>
            <Badge variant="outline" className="mt-1 text-xs">{match.theirItem.category}</Badge>
          </div>
        </div>
        
        {match.reasons.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {match.reasons.map((reason, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {reason}
              </Badge>
            ))}
          </div>
        )}
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1" 
            asChild
            data-testid={`button-view-profile-${match.user.id}`}
          >
            <Link href={`/community?user=${match.user.id}`}>
              View Profile
            </Link>
          </Button>
          <Button 
            size="sm" 
            className="flex-1" 
            asChild
            data-testid={`button-propose-barter-${match.user.id}`}
          >
            <Link href={`/barters?propose=${match.theirItem.type}-${match.theirItem.id}`}>
              <LinkIcon className="h-3 w-3 mr-1" />
              Propose Barter
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MatchesPage() {
  const { user } = useAuth();
  
  const { data: matches, isLoading, refetch, isRefetching } = useQuery<BarterMatch[]>({
    queryKey: ["/api/matches"],
  });
  
  const { data: summary } = useQuery<MatchSummary>({
    queryKey: ["/api/matches/summary"],
  });

  return (
    <AppLayout>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              Barter Matches
            </h1>
            <p className="text-muted-foreground mt-1">
              Discover compatible opportunities based on your offers and requests
            </p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => refetch()}
            disabled={isRefetching}
            data-testid="button-refresh-matches"
          >
            {isRefetching ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCcw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
        </div>
        
        {summary && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold" data-testid="text-total-matches">{summary.totalMatches}</p>
                    <p className="text-sm text-muted-foreground">Total Matches</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <Zap className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold" data-testid="text-mutual-matches">{summary.mutualMatches}</p>
                    <p className="text-sm text-muted-foreground">Mutual Matches</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-secondary">
                    <Users className="h-5 w-5 text-secondary-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1" data-testid="text-top-categories">Top Categories</p>
                    <div className="flex flex-wrap gap-1">
                      {summary.topCategories.slice(0, 2).map((cat) => (
                        <Badge key={cat} variant="secondary" className="text-xs">
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !matches || matches.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Matches Found Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create more offers or requests to discover compatible barter opportunities.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Button asChild data-testid="button-create-offer">
                  <Link href="/my-offers">Create an Offer</Link>
                </Button>
                <Button variant="outline" asChild data-testid="button-create-request">
                  <Link href="/my-requests">Create a Request</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((match, index) => (
              <MatchCard key={`${match.user.id}-${match.myItem.id}-${match.theirItem.id}`} match={match} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
