import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { UserRatingDisplay } from "@/components/review-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  MapPin,
  Globe,
  DollarSign,
  HandshakeIcon,
  Users,
  Package,
  Filter,
  Loader2,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { Offer, Request, User } from "@shared/schema";
import { CATEGORIES } from "@shared/schema";
import { OfferImageGallery } from "@/components/offer-image-gallery";

type CommunityOffer = Offer & { user: Pick<User, "id" | "name" | "role" | "city" | "country"> };
type CommunityRequest = Request & { user: Pick<User, "id" | "name" | "role" | "city" | "country"> };

function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function FilterBar({
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  remoteFilter,
  setRemoteFilter,
}: {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  categoryFilter: string;
  setCategoryFilter: (c: string) => void;
  remoteFilter: string;
  setRemoteFilter: (r: string) => void;
}) {
  return (
    <div className="sticky top-14 z-30 bg-background/95 backdrop-blur border-b py-4 -mx-6 px-6 mb-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search offers and requests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-community-search"
          />
        </div>
        <div className="flex gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[140px]" data-testid="select-community-category">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={remoteFilter} onValueChange={setRemoteFilter}>
            <SelectTrigger className="w-[120px]" data-testid="select-community-remote">
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="remote">Remote Only</SelectItem>
              <SelectItem value="local">Local Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function ProposeBarterDialog({
  item,
  itemType,
  isOpen,
  onClose,
}: {
  item: CommunityOffer | CommunityRequest | null;
  itemType: "offer" | "request";
  isOpen: boolean;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedMyOffer, setSelectedMyOffer] = useState<string>("");
  const [selectedMyRequest, setSelectedMyRequest] = useState<string>("");
  const [message, setMessage] = useState("");

  const { data: myOffers = [] } = useQuery<Offer[]>({
    queryKey: ["/api/offers"],
    enabled: isOpen,
  });

  const { data: myRequests = [] } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    enabled: isOpen,
  });

  const activeOffers = myOffers.filter(o => o.active);
  const activeRequests = myRequests.filter(r => r.active);

  const proposeMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        initiatorId: user!.id,
        recipientId: item!.user.id,
        initiatorOfferId: selectedMyOffer ? parseInt(selectedMyOffer) : null,
        initiatorRequestId: selectedMyRequest ? parseInt(selectedMyRequest) : null,
        recipientOfferId: itemType === "offer" ? item!.id : null,
        recipientRequestId: itemType === "request" ? item!.id : null,
        message: message || null,
        status: "PENDING",
      };
      const res = await apiRequest("POST", "/api/barter-proposals", payload);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/barter-proposals"] });
      toast({ title: "Barter proposal sent!" });
      onClose();
      setLocation(`/app/barters/${data.id}`);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to send proposal", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = () => {
    if (!selectedMyOffer && !selectedMyRequest) {
      toast({ title: "Please select what you want to offer or request", variant: "destructive" });
      return;
    }
    proposeMutation.mutate();
  };

  if (!item) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Propose a Barter</DialogTitle>
          <DialogDescription>
            Create a trade proposal with {item.user.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="text-xs text-muted-foreground mb-1">
              {itemType === "offer" ? "Their Offer" : "Their Request"}
            </div>
            <div className="font-medium">{item.title}</div>
            <div className="text-sm text-muted-foreground">{item.user.name}</div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                What I'll offer in exchange:
              </label>
              <Select
                value={selectedMyOffer || "none"}
                onValueChange={(v) => setSelectedMyOffer(v === "none" ? "" : v)}
              >
                <SelectTrigger data-testid="select-my-offer">
                  <SelectValue placeholder="Select one of your offers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {activeOffers.map((offer) => (
                    <SelectItem key={offer.id} value={offer.id.toString()}>
                      {offer.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="text-center text-sm text-muted-foreground">and/or</div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                What I need in return:
              </label>
              <Select
                value={selectedMyRequest || "none"}
                onValueChange={(v) => setSelectedMyRequest(v === "none" ? "" : v)}
              >
                <SelectTrigger data-testid="select-my-request">
                  <SelectValue placeholder="Select one of your requests" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {activeRequests.map((request) => (
                    <SelectItem key={request.id} value={request.id.toString()}>
                      {request.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Message (optional)
            </label>
            <Textarea
              placeholder="Introduce yourself and explain your proposal..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[100px]"
              data-testid="input-proposal-message"
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={proposeMutation.isPending || (!selectedMyOffer && !selectedMyRequest)}
              data-testid="button-send-proposal"
            >
              {proposeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <HandshakeIcon className="mr-2 h-4 w-4" />
                  Send Proposal
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CommunityCard({
  item,
  type,
  onPropose,
  isOwnItem,
}: {
  item: CommunityOffer | CommunityRequest;
  type: "offer" | "request";
  onPropose: () => void;
  isOwnItem: boolean;
}) {
  return (
    <Card className="hover-elevate" data-testid={`card-community-${type}-${item.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <Badge variant="secondary">{item.category}</Badge>
              <Badge variant="outline" className="text-xs">
                {type === "offer" ? "Offering" : "Seeking"}
              </Badge>
            </div>
            <CardTitle className="text-lg line-clamp-1">{item.title}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {type === "offer" && (
          <OfferImageGallery images={(item as CommunityOffer).images} className="mb-4" />
        )}
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {item.description}
        </p>
        
        <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap mb-4">
          {item.estimatedValue && (
            <span className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {item.estimatedValue}
            </span>
          )}
          {item.isRemoteFriendly && (
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3" />
              Remote OK
            </span>
          )}
          {(item.city || item.country) && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {[item.city, item.country].filter(Boolean).join(", ")}
            </span>
          )}
        </div>
        
        <div className="flex items-center justify-between gap-4 pt-4 border-t">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                {getInitials(item.user.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="text-sm font-medium">{item.user.name}</div>
              <UserRatingDisplay userId={item.user.id} />
            </div>
          </div>
          {!isOwnItem && (
            <Button size="sm" onClick={onPropose} data-testid={`button-propose-${type}-${item.id}`}>
              <HandshakeIcon className="mr-2 h-4 w-4" />
              Propose Barter
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ type }: { type: "offers" | "requests" }) {
  return (
    <div className="text-center py-12">
      {type === "offers" ? (
        <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
      ) : (
        <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
      )}
      <h3 className="font-semibold text-foreground mb-2">
        No {type} found
      </h3>
      <p className="text-sm text-muted-foreground">
        Try adjusting your filters or search terms
      </p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Card key={i}>
          <CardHeader>
            <div className="flex gap-2 mb-2">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-12 w-full mb-4" />
            <Skeleton className="h-4 w-32 mb-4" />
            <div className="flex items-center gap-2 pt-4 border-t">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div>
                <Skeleton className="h-4 w-24 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function CommunityPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("offers");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [remoteFilter, setRemoteFilter] = useState("all");
  const [proposalItem, setProposalItem] = useState<{
    item: CommunityOffer | CommunityRequest;
    type: "offer" | "request";
  } | null>(null);

  const { data: offers = [], isLoading: offersLoading } = useQuery<CommunityOffer[]>({
    queryKey: ["/api/offers", "community"],
  });

  const { data: requests = [], isLoading: requestsLoading } = useQuery<CommunityRequest[]>({
    queryKey: ["/api/requests", "community"],
  });

  const filterItems = <T extends CommunityOffer | CommunityRequest>(items: T[]): T[] => {
    return items.filter((item) => {
      const matchesSearch = searchQuery === "" || 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      
      const matchesRemote = remoteFilter === "all" ||
        (remoteFilter === "remote" && item.isRemoteFriendly) ||
        (remoteFilter === "local" && !item.isRemoteFriendly);
      
      return matchesSearch && matchesCategory && matchesRemote && item.active;
    });
  };

  const filteredOffers = filterItems(offers);
  const filteredRequests = filterItems(requests);

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">
            Community Marketplace
          </h1>
          <p className="text-muted-foreground mt-1">
            Browse offers and requests from the barter community
          </p>
        </div>

        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          remoteFilter={remoteFilter}
          setRemoteFilter={setRemoteFilter}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="offers" className="gap-2" data-testid="tab-community-offers">
              <Package className="h-4 w-4" />
              Offers ({filteredOffers.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="gap-2" data-testid="tab-community-requests">
              <Search className="h-4 w-4" />
              Requests ({filteredRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="offers">
            {offersLoading ? (
              <LoadingSkeleton />
            ) : filteredOffers.length === 0 ? (
              <EmptyState type="offers" />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredOffers.map((offer) => (
                  <CommunityCard
                    key={offer.id}
                    item={offer}
                    type="offer"
                    isOwnItem={offer.userId === user?.id}
                    onPropose={() => setProposalItem({ item: offer, type: "offer" })}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="requests">
            {requestsLoading ? (
              <LoadingSkeleton />
            ) : filteredRequests.length === 0 ? (
              <EmptyState type="requests" />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRequests.map((request) => (
                  <CommunityCard
                    key={request.id}
                    item={request}
                    type="request"
                    isOwnItem={request.userId === user?.id}
                    onPropose={() => setProposalItem({ item: request, type: "request" })}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <ProposeBarterDialog
          item={proposalItem?.item || null}
          itemType={proposalItem?.type || "offer"}
          isOpen={!!proposalItem}
          onClose={() => setProposalItem(null)}
        />
      </div>
    </AppLayout>
  );
}
