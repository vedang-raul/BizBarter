import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Loader2, Sparkles, ArrowRight, MapPin, RefreshCcw,
  Users, Target, Zap, HandshakeIcon, Package, Star,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { UserRatingDisplay } from "@/components/review-dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Offer, Request } from "@shared/schema";

interface BarterMatch {
  type: "offer-to-request" | "request-to-offer" | "mutual";
  myItem: {
    id: number;
    title: string;
    categories: string[];
    type: "offer" | "request";
  };
  theirItem: {
    id: number;
    title: string;
    categories: string[];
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

interface UserProfile {
  id: number;
  name: string;
  role: string | null;
  city: string | null;
  country: string | null;
  offers: Offer[];
  requests: Request[];
  rating: { averageRating: number; totalReviews: number };
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function getMatchTypeColor(type: BarterMatch["type"]) {
  switch (type) {
    case "mutual": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
    case "offer-to-request": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100";
    case "request-to-offer": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100";
    default: return "";
  }
}

function getMatchTypeLabel(type: BarterMatch["type"]) {
  switch (type) {
    case "mutual": return "Mutual Match";
    case "offer-to-request": return "Your Offer Matches";
    case "request-to-offer": return "Your Request Matches";
    default: return "";
  }
}

function getMatchScoreColor(score: number) {
  if (score >= 60) return "text-green-600 dark:text-green-400";
  if (score >= 40) return "text-yellow-600 dark:text-yellow-400";
  return "text-gray-600 dark:text-gray-400";
}

// ── Propose Barter Dialog ──────────────────────────────────────────────────────

function ProposeBarterDialog({
  match,
  open,
  onClose,
}: {
  match: BarterMatch | null;
  open: boolean;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [message, setMessage] = useState("");

  const proposeMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        initiatorId: user!.id,
        recipientId: match!.user.id,
        initiatorOfferId: match!.myItem.type === "offer" ? match!.myItem.id : null,
        initiatorRequestId: match!.myItem.type === "request" ? match!.myItem.id : null,
        recipientOfferId: match!.theirItem.type === "offer" ? match!.theirItem.id : null,
        recipientRequestId: match!.theirItem.type === "request" ? match!.theirItem.id : null,
        message: message.trim() || null,
        status: "PENDING",
      };
      const res = await apiRequest("POST", "/api/barter-proposals", payload);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/barter-proposals"] });
      toast({ title: "Barter proposal sent!" });
      setMessage("");
      onClose();
      setLocation(`/app/barters/${data.id}`);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to send proposal", description: error.message, variant: "destructive" });
    },
  });

  if (!match) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { setMessage(""); onClose(); } }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Propose a Barter</DialogTitle>
          <DialogDescription>
            Send a trade proposal to {match.user.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">
                Your {match.myItem.type}
              </p>
              <p className="font-medium text-sm">{match.myItem.title}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {(match.myItem.categories ?? [match.myItem.category]).map((c: string) => (
                  <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                ))}
              </div>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">
                Their {match.theirItem.type}
              </p>
              <p className="font-medium text-sm">{match.theirItem.title}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {(match.theirItem.categories ?? [match.theirItem.category]).map((c: string) => (
                  <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Message (optional)</label>
            <Textarea
              placeholder={`Introduce yourself and explain why this is a good trade for ${match.user.name}...`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[90px] resize-none"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button variant="outline" className="flex-1" onClick={() => { setMessage(""); onClose(); }}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={() => proposeMutation.mutate()}
              disabled={proposeMutation.isPending}
            >
              {proposeMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <HandshakeIcon className="h-4 w-4 mr-2" />
              )}
              Send Proposal
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── View Profile Sheet ─────────────────────────────────────────────────────────

function ViewProfileSheet({
  match,
  open,
  onClose,
  onPropose,
}: {
  match: BarterMatch | null;
  open: boolean;
  onClose: () => void;
  onPropose: () => void;
}) {
  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: [`/api/users/${match?.user.id}/profile`],
    enabled: open && !!match,
  });

  if (!match) return null;

  const location = [match.user.city, match.user.country].filter(Boolean).join(", ");

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle>Member Profile</SheetTitle>
          <SheetDescription>
            View {match.user.name}'s details and listings
          </SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Identity */}
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14">
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {getInitials(match.user.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg font-semibold">{match.user.name}</h3>
                {match.user.role && (
                  <p className="text-sm text-muted-foreground">{match.user.role}</p>
                )}
                {location && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <MapPin className="h-3 w-3" />
                    <span>{location}</span>
                  </div>
                )}
                <div className="mt-1">
                  <UserRatingDisplay userId={match.user.id} />
                </div>
              </div>
            </div>

            {profile && (
              <>
                {/* Rating summary */}
                {profile.rating.totalReviews > 0 && (
                  <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                    <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                    <span className="text-sm font-medium">
                      {profile.rating.averageRating.toFixed(1)} / 5
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({profile.rating.totalReviews} review{profile.rating.totalReviews !== 1 ? "s" : ""})
                    </span>
                  </div>
                )}

                <Separator />

                {/* Offers */}
                <div>
                  <h4 className="text-sm font-semibold flex items-center gap-2 mb-3">
                    <Package className="h-4 w-4 text-primary" />
                    Active Offers ({profile.offers.length})
                  </h4>
                  {profile.offers.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No active offers</p>
                  ) : (
                    <div className="space-y-2">
                      {profile.offers.map((offer) => (
                        <div key={offer.id} className="p-3 bg-muted/50 rounded-lg">
                          <p className="text-sm font-medium">{offer.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex flex-wrap gap-1 mt-1">
                {(offer.categories ?? [offer.category]).map((c: string) => (
                  <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>
                ))}
              </div>
                            {offer.estimatedValue && (
                              <span className="text-xs text-muted-foreground">
                                ~${offer.estimatedValue}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                {/* Requests */}
                <div>
                  <h4 className="text-sm font-semibold flex items-center gap-2 mb-3">
                    <Target className="h-4 w-4 text-primary" />
                    Active Requests ({profile.requests.length})
                  </h4>
                  {profile.requests.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No active requests</p>
                  ) : (
                    <div className="space-y-2">
                      {profile.requests.map((req) => (
                        <div key={req.id} className="p-3 bg-muted/50 rounded-lg">
                          <p className="text-sm font-medium">{req.title}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                {(req.categories ?? [req.category]).map((c: string) => (
                  <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>
                ))}
              </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            <Separator />

            <Button
              className="w-full"
              onClick={() => { onClose(); onPropose(); }}
            >
              <HandshakeIcon className="h-4 w-4 mr-2" />
              Propose Barter with {match.user.name}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ── Match Card ─────────────────────────────────────────────────────────────────

function MatchCard({
  match,
  onViewProfile,
  onPropose,
}: {
  match: BarterMatch;
  onViewProfile: (m: BarterMatch) => void;
  onPropose: (m: BarterMatch) => void;
}) {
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
            <div className="flex flex-wrap justify-center gap-1 mt-1">
              {(match.myItem.categories ?? [match.myItem.category]).map((c: string) => (
                <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
              ))}
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <div className="flex-1 text-center">
            <p className="text-xs text-muted-foreground mb-1">Their {match.theirItem.type}</p>
            <p className="text-sm font-medium">{match.theirItem.title}</p>
            <div className="flex flex-wrap justify-center gap-1 mt-1">
              {(match.theirItem.categories ?? [match.theirItem.category]).map((c: string) => (
                <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
              ))}
            </div>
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
            onClick={() => onViewProfile(match)}
            data-testid={`button-view-profile-${match.user.id}`}
          >
            View Profile
          </Button>
          <Button
            size="sm"
            className="flex-1"
            onClick={() => onPropose(match)}
            data-testid={`button-propose-barter-${match.user.id}`}
          >
            <HandshakeIcon className="h-3 w-3 mr-1" />
            Propose Barter
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function MatchesPage() {
  const [proposeMatch, setProposeMatch] = useState<BarterMatch | null>(null);
  const [profileMatch, setProfileMatch] = useState<BarterMatch | null>(null);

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
                  <Link href="/app/offers/new">Create an Offer</Link>
                </Button>
                <Button variant="outline" asChild data-testid="button-create-request">
                  <Link href="/app/requests/new">Create a Request</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((match) => (
              <MatchCard
                key={`${match.user.id}-${match.myItem.id}-${match.theirItem.id}`}
                match={match}
                onViewProfile={setProfileMatch}
                onPropose={setProposeMatch}
              />
            ))}
          </div>
        )}
      </div>

      <ProposeBarterDialog
        match={proposeMatch}
        open={!!proposeMatch}
        onClose={() => setProposeMatch(null)}
      />

      <ViewProfileSheet
        match={profileMatch}
        open={!!profileMatch}
        onClose={() => setProfileMatch(null)}
        onPropose={() => {
          if (profileMatch) setProposeMatch(profileMatch);
        }}
      />
    </AppLayout>
  );
}
