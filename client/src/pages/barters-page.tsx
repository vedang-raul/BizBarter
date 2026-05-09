import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useWebSocket } from "@/hooks/use-websocket";
import { AppLayout } from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ReviewDialog, UserRatingDisplay } from "@/components/review-dialog";
import {
  ArrowLeft,
  ArrowRight,
  MessageSquare,
  Check,
  X,
  Send,
  Loader2,
  HandshakeIcon,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Wifi,
  WifiOff,
  Star,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { BarterProposal, Message, User, Offer, Request } from "@shared/schema";

type FullProposal = BarterProposal & {
  initiator: Pick<User, "id" | "name" | "role" | "email">;
  recipient: Pick<User, "id" | "name" | "role" | "email">;
  initiatorOffer?: Pick<Offer, "id" | "title" | "description" | "category">;
  initiatorRequest?: Pick<Request, "id" | "title" | "description" | "category">;
  recipientOffer?: Pick<Offer, "id" | "title" | "description" | "category">;
  recipientRequest?: Pick<Request, "id" | "title" | "description" | "category">;
  messages?: (Message & { sender: Pick<User, "id" | "name"> })[];
};

function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { className: string; icon: React.ElementType }> = {
    PENDING: { 
      className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
      icon: Clock 
    },
    ACCEPTED: { 
      className: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
      icon: CheckCircle2 
    },
    DECLINED: { 
      className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      icon: XCircle 
    },
    COMPLETED: { 
      className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      icon: Check 
    },
    CANCELLED: { 
      className: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
      icon: AlertCircle 
    },
  };

  const config = statusConfig[status] || statusConfig.PENDING;
  const Icon = config.icon;

  return (
    <Badge className={`${config.className} border-0 gap-1`}>
      <Icon className="h-3 w-3" />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}

function ProposalCard({ proposal, userId }: { proposal: FullProposal; userId: number }) {
  const isInitiator = proposal.initiatorId === userId;
  const otherParty = isInitiator ? proposal.recipient : proposal.initiator;
  const myItem = isInitiator 
    ? (proposal.initiatorOffer?.title || proposal.initiatorRequest?.title)
    : (proposal.recipientOffer?.title || proposal.recipientRequest?.title);
  const theirItem = isInitiator 
    ? (proposal.recipientOffer?.title || proposal.recipientRequest?.title)
    : (proposal.initiatorOffer?.title || proposal.initiatorRequest?.title);

  return (
    <Link href={`/app/barters/${proposal.id}`}>
      <Card className="hover-elevate cursor-pointer" data-testid={`card-barter-${proposal.id}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4 mb-3">
            <StatusBadge status={proposal.status} />
            <span className="text-xs text-muted-foreground">
              {new Date(proposal.createdAt!).toLocaleDateString()}
            </span>
          </div>
          
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                {getInitials(otherParty.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-foreground">{otherParty.name}</div>
              <div className="text-xs text-muted-foreground">{otherParty.role}</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <div className="flex-1 p-2 bg-muted/50 rounded text-center truncate">
              {myItem || "Your item"}
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <div className="flex-1 p-2 bg-muted/50 rounded text-center truncate">
              {theirItem || "Their item"}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function BartersListPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("all");

  const { data: proposals = [], isLoading } = useQuery<FullProposal[]>({
    queryKey: ["/api/barter-proposals"],
  });

  const filterProposals = (status?: string) => {
    if (!status || status === "all") return proposals;
    return proposals.filter(p => p.status === status);
  };

  const tabCounts = {
    all: proposals.length,
    PENDING: proposals.filter(p => p.status === "PENDING").length,
    ACCEPTED: proposals.filter(p => p.status === "ACCEPTED").length,
    COMPLETED: proposals.filter(p => p.status === "COMPLETED").length,
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">My Barters</h1>
          <p className="text-muted-foreground mt-1">Track and manage your barter proposals</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="all" data-testid="tab-barters-all">
              All ({tabCounts.all})
            </TabsTrigger>
            <TabsTrigger value="PENDING" data-testid="tab-barters-pending">
              Pending ({tabCounts.PENDING})
            </TabsTrigger>
            <TabsTrigger value="ACCEPTED" data-testid="tab-barters-accepted">
              Active ({tabCounts.ACCEPTED})
            </TabsTrigger>
            <TabsTrigger value="COMPLETED" data-testid="tab-barters-completed">
              Completed ({tabCounts.COMPLETED})
            </TabsTrigger>
          </TabsList>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="h-6 w-20 mb-4" />
                    <div className="flex items-center gap-3 mb-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div>
                        <Skeleton className="h-4 w-24 mb-1" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filterProposals(activeTab).length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">No barters found</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {activeTab === "all" 
                    ? "Start by browsing the community and proposing your first barter"
                    : `No ${activeTab.toLowerCase()} barters at the moment`}
                </p>
                {activeTab === "all" && (
                  <Link href="/app/community">
                    <Button>
                      <HandshakeIcon className="mr-2 h-4 w-4" />
                      Browse Community
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filterProposals(activeTab).map((proposal) => (
                <ProposalCard key={proposal.id} proposal={proposal} userId={user!.id} />
              ))}
            </div>
          )}
        </Tabs>
      </div>
    </AppLayout>
  );
}

function BarterDetailPage({ id }: { id: string }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [message, setMessage] = useState("");
  const [localMessages, setLocalMessages] = useState<(Message & { sender: Pick<User, "id" | "name"> })[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleNewMessage = useCallback((newMsg: any) => {
    if (newMsg.barterProposalId === parseInt(id)) {
      setLocalMessages(prev => {
        const exists = prev.some(m => m.id === newMsg.id);
        if (exists) return prev;
        return [...prev, newMsg];
      });
      setOtherUserTyping(false);
    }
  }, [id]);

  const handleTyping = useCallback((data: any) => {
    if (data.proposalId === parseInt(id) && data.userId !== user?.id) {
      setOtherUserTyping(true);
    }
  }, [id, user?.id]);

  const handleStopTyping = useCallback((data: any) => {
    if (data.proposalId === parseInt(id) && data.userId !== user?.id) {
      setOtherUserTyping(false);
    }
  }, [id, user?.id]);

  const { 
    isConnected, 
    subscribeToProposal, 
    unsubscribeFromProposal, 
    sendTyping: wsSendTyping, 
    sendStopTyping: wsSendStopTyping 
  } = useWebSocket({
    onNewMessage: handleNewMessage,
    onTyping: handleTyping,
    onStopTyping: handleStopTyping,
    onProposalUpdate: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/barter-proposals", id] });
    },
  });

  const { data: proposal, isLoading } = useQuery<FullProposal>({
    queryKey: ["/api/barter-proposals", id],
  });

  useEffect(() => {
    if (proposal?.messages) {
      setLocalMessages(proposal.messages);
    }
  }, [proposal?.messages]);

  useEffect(() => {
    if (isConnected && id) {
      subscribeToProposal(parseInt(id));
    }
    return () => {
      if (id) {
        unsubscribeFromProposal(parseInt(id));
      }
    };
  }, [isConnected, id, subscribeToProposal, unsubscribeFromProposal]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [localMessages]);

  const handleTypingIndicator = useCallback(() => {
    if (!isTyping) {
      setIsTyping(true);
      wsSendTyping(parseInt(id));
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      wsSendStopTyping(parseInt(id));
    }, 2000);
  }, [id, isTyping, wsSendTyping, wsSendStopTyping]);

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const res = await apiRequest("PATCH", `/api/barter-proposals/${id}`, { status });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/barter-proposals"] });
      toast({ title: "Status updated!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update status", description: error.message, variant: "destructive" });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/barter-proposals/${id}/messages`, {
        barterProposalId: parseInt(id),
        senderId: user!.id,
        content: message,
      });
      return await res.json();
    },
    onSuccess: () => {
      setMessage("");
      setIsTyping(false);
      wsSendStopTyping(parseInt(id));
    },
    onError: (error: Error) => {
      toast({ title: "Failed to send message", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 max-w-4xl mx-auto">
          <Skeleton className="h-8 w-32 mb-6" />
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-48 w-full" />
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  if (!proposal) {
    return (
      <AppLayout>
        <div className="p-6 max-w-4xl mx-auto text-center">
          <h2 className="text-xl font-semibold mb-2">Barter not found</h2>
          <Button onClick={() => setLocation("/app/barters")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Barters
          </Button>
        </div>
      </AppLayout>
    );
  }

  const isInitiator = proposal.initiatorId === user?.id;
  const isRecipient = proposal.recipientId === user?.id;
  const canRespond = isRecipient && proposal.status === "PENDING";
  const canComplete = proposal.status === "ACCEPTED";
  const canCancel = (isInitiator || isRecipient) && proposal.status === "PENDING";

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => setLocation("/app/barters")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Barters
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <CardTitle>Barter Proposal</CardTitle>
                  <StatusBadge status={proposal.status} />
                </div>
                <CardDescription>
                  Created on {new Date(proposal.createdAt!).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {getInitials(proposal.initiator.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-foreground">
                          {proposal.initiator.name}
                          {isInitiator && <span className="text-primary ml-1">(You)</span>}
                        </div>
                        <div className="text-xs text-muted-foreground">{proposal.initiator.role}</div>
                        <UserRatingDisplay userId={proposal.initiator.id} />
                      </div>
                    </div>
                    
                    {proposal.initiatorOffer && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Offering</div>
                        <div className="font-medium">{proposal.initiatorOffer.title}</div>
                        <Badge variant="secondary" className="mt-2 text-xs">
                          {proposal.initiatorOffer.category}
                        </Badge>
                      </div>
                    )}
                    
                    {proposal.initiatorRequest && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Requesting</div>
                        <div className="font-medium">{proposal.initiatorRequest.title}</div>
                        <Badge variant="secondary" className="mt-2 text-xs">
                          {proposal.initiatorRequest.category}
                        </Badge>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-accent text-accent-foreground">
                          {getInitials(proposal.recipient.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-foreground">
                          {proposal.recipient.name}
                          {isRecipient && <span className="text-primary ml-1">(You)</span>}
                        </div>
                        <div className="text-xs text-muted-foreground">{proposal.recipient.role}</div>
                        <UserRatingDisplay userId={proposal.recipient.id} />
                      </div>
                    </div>
                    
                    {proposal.recipientOffer && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Offering</div>
                        <div className="font-medium">{proposal.recipientOffer.title}</div>
                        <Badge variant="secondary" className="mt-2 text-xs">
                          {proposal.recipientOffer.category}
                        </Badge>
                      </div>
                    )}
                    
                    {proposal.recipientRequest && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Requesting</div>
                        <div className="font-medium">{proposal.recipientRequest.title}</div>
                        <Badge variant="secondary" className="mt-2 text-xs">
                          {proposal.recipientRequest.category}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                {proposal.message && (
                  <div className="mt-6 pt-6 border-t">
                    <div className="text-sm text-muted-foreground mb-2">Initial message:</div>
                    <p className="text-foreground">{proposal.message}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <CardTitle className="text-lg">Messages</CardTitle>
                  <div className="flex items-center gap-2">
                    {isConnected ? (
                      <Badge variant="secondary" className="text-xs gap-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        <Wifi className="h-3 w-3" />
                        Live
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs gap-1 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                        <WifiOff className="h-3 w-3" />
                        Connecting...
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px] pr-4" ref={scrollAreaRef}>
                  {localMessages.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No messages yet. Start the conversation!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {localMessages.map((msg) => {
                        const isMe = msg.senderId === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[80%] p-3 rounded-2xl ${
                                isMe
                                  ? "bg-primary text-primary-foreground rounded-br-sm"
                                  : "bg-muted rounded-bl-sm"
                              }`}
                            >
                              <div className="text-xs opacity-70 mb-1">
                                {msg.sender?.name || 'User'}
                              </div>
                              <p className="text-sm">{msg.content}</p>
                              <div className="text-xs opacity-50 mt-1">
                                {new Date(msg.createdAt!).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {otherUserTyping && (
                        <div className="flex justify-start">
                          <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-2">
                            <div className="flex gap-1">
                              <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                              <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                              <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </ScrollArea>

                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Textarea
                    placeholder="Type your message..."
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      handleTypingIndicator();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (message.trim()) {
                          sendMessageMutation.mutate();
                        }
                      }
                    }}
                    className="min-h-[60px] resize-none"
                    data-testid="input-barter-message"
                  />
                  <Button
                    onClick={() => sendMessageMutation.mutate()}
                    disabled={!message.trim() || sendMessageMutation.isPending}
                    data-testid="button-send-message"
                  >
                    {sendMessageMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {canRespond && (
                  <>
                    <Button
                      className="w-full"
                      onClick={() => updateStatusMutation.mutate("ACCEPTED")}
                      disabled={updateStatusMutation.isPending}
                      data-testid="button-accept-barter"
                    >
                      <Check className="mr-2 h-4 w-4" />
                      Accept Proposal
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => updateStatusMutation.mutate("DECLINED")}
                      disabled={updateStatusMutation.isPending}
                      data-testid="button-decline-barter"
                    >
                      <X className="mr-2 h-4 w-4" />
                      Decline Proposal
                    </Button>
                  </>
                )}

                {canComplete && (
                  <Button
                    className="w-full"
                    onClick={() => updateStatusMutation.mutate("COMPLETED")}
                    disabled={updateStatusMutation.isPending}
                    data-testid="button-complete-barter"
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Mark as Completed
                  </Button>
                )}

                {canCancel && isInitiator && (
                  <Button
                    variant="outline"
                    className="w-full text-destructive hover:text-destructive"
                    onClick={() => updateStatusMutation.mutate("CANCELLED")}
                    disabled={updateStatusMutation.isPending}
                    data-testid="button-cancel-barter"
                  >
                    Cancel Proposal
                  </Button>
                )}

                {proposal.status === "PENDING" && isInitiator && (
                  <p className="text-xs text-muted-foreground text-center">
                    Waiting for {proposal.recipient.name} to respond
                  </p>
                )}

                {proposal.status === "DECLINED" || proposal.status === "CANCELLED" ? (
                  <p className="text-xs text-muted-foreground text-center">
                    This barter has been {proposal.status.toLowerCase()}
                  </p>
                ) : null}
              </CardContent>
            </Card>

            {proposal.status === "COMPLETED" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star className="h-5 w-5 text-amber-500" />
                    Leave a Review
                  </CardTitle>
                  <CardDescription>
                    Share your experience with {isInitiator ? proposal.recipient.name : proposal.initiator.name}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ReviewDialog
                    proposalId={proposal.id}
                    recipientName={isInitiator ? proposal.recipient.name : proposal.initiator.name}
                    trigger={
                      <Button className="w-full" data-testid="button-leave-review">
                        <Star className="mr-2 h-4 w-4" />
                        Rate Your Experience
                      </Button>
                    }
                  />
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Status Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">Proposal Sent</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(proposal.createdAt!).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {proposal.status !== "PENDING" && (
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        proposal.status === "ACCEPTED" || proposal.status === "COMPLETED"
                          ? "bg-teal-100 dark:bg-teal-900/30"
                          : "bg-red-100 dark:bg-red-900/30"
                      }`}>
                        {proposal.status === "ACCEPTED" || proposal.status === "COMPLETED" ? (
                          <Check className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                        ) : (
                          <X className="w-4 h-4 text-red-700 dark:text-red-400" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-medium">
                          {proposal.status === "DECLINED" && "Declined"}
                          {proposal.status === "CANCELLED" && "Cancelled"}
                          {(proposal.status === "ACCEPTED" || proposal.status === "COMPLETED") && "Accepted"}
                        </div>
                      </div>
                    </div>
                  )}

                  {proposal.status === "COMPLETED" && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-green-700 dark:text-green-400" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">Completed</div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default function BartersPage() {
  const [match, params] = useRoute("/app/barters/:id");

  if (match && params?.id) {
    return <BarterDetailPage id={params.id} />;
  }

  return <BartersListPage />;
}
