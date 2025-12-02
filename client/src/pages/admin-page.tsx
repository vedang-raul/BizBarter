import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Users,
  Package,
  Search,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import type { User, Offer, Request, BarterProposal } from "@shared/schema";

function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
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

function StatCard({ 
  title, 
  value, 
  icon: Icon 
}: { 
  title: string; 
  value: number | string; 
  icon: React.ElementType;
}) {
  return (
    <Card>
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
      </CardContent>
    </Card>
  );
}

function UsersTable({ users }: { users: User[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Admin</TableHead>
          <TableHead>Joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell>
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{user.name}</div>
                  <div className="text-xs text-muted-foreground">@{user.username}</div>
                </div>
              </div>
            </TableCell>
            <TableCell className="text-sm">{user.email}</TableCell>
            <TableCell>
              <Badge variant="secondary">{user.role || "Member"}</Badge>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {[user.city, user.country].filter(Boolean).join(", ") || "—"}
            </TableCell>
            <TableCell>
              {user.isAdmin && (
                <Badge className="bg-primary/10 text-primary border-0">Admin</Badge>
              )}
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function OffersTable({ offers }: { offers: (Offer & { user?: { name: string } })[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead>Value</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {offers.map((offer) => (
          <TableRow key={offer.id}>
            <TableCell className="font-medium max-w-[200px] truncate">
              {offer.title}
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{offer.category}</Badge>
            </TableCell>
            <TableCell className="text-sm">{offer.user?.name || "Unknown"}</TableCell>
            <TableCell className="text-sm">
              {offer.estimatedValue ? `$${offer.estimatedValue}` : "—"}
            </TableCell>
            <TableCell>
              <Badge variant={offer.active ? "default" : "outline"}>
                {offer.active ? "Active" : "Inactive"}
              </Badge>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {offer.createdAt ? new Date(offer.createdAt).toLocaleDateString() : "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function RequestsTable({ requests }: { requests: (Request & { user?: { name: string } })[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead>Value</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.map((request) => (
          <TableRow key={request.id}>
            <TableCell className="font-medium max-w-[200px] truncate">
              {request.title}
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{request.category}</Badge>
            </TableCell>
            <TableCell className="text-sm">{request.user?.name || "Unknown"}</TableCell>
            <TableCell className="text-sm">
              {request.estimatedValue ? `$${request.estimatedValue}` : "—"}
            </TableCell>
            <TableCell>
              <Badge variant={request.active ? "default" : "outline"}>
                {request.active ? "Active" : "Inactive"}
              </Badge>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ProposalsTable({ proposals }: { proposals: (BarterProposal & { 
  initiator?: { name: string }; 
  recipient?: { name: string };
})[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Initiator</TableHead>
          <TableHead>Recipient</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {proposals.map((proposal) => (
          <TableRow key={proposal.id}>
            <TableCell className="font-mono text-sm">#{proposal.id}</TableCell>
            <TableCell className="text-sm">{proposal.initiator?.name || "Unknown"}</TableCell>
            <TableCell className="text-sm">{proposal.recipient?.name || "Unknown"}</TableCell>
            <TableCell>
              <StatusBadge status={proposal.status} />
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {proposal.createdAt ? new Date(proposal.createdAt).toLocaleDateString() : "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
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
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminPage() {
  const { user } = useAuth();

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: offers = [], isLoading: offersLoading } = useQuery<(Offer & { user?: { name: string } })[]>({
    queryKey: ["/api/admin/offers"],
  });

  const { data: requests = [], isLoading: requestsLoading } = useQuery<(Request & { user?: { name: string } })[]>({
    queryKey: ["/api/admin/requests"],
  });

  const { data: proposals = [], isLoading: proposalsLoading } = useQuery<(BarterProposal & { 
    initiator?: { name: string }; 
    recipient?: { name: string };
  })[]>({
    queryKey: ["/api/admin/proposals"],
  });

  const isLoading = usersLoading || offersLoading || requestsLoading || proposalsLoading;

  if (!user?.isAdmin) {
    return (
      <AppLayout>
        <div className="p-6 text-center">
          <ShieldCheck className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to view this page.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-primary" />
            Admin Panel
          </h1>
          <p className="text-muted-foreground mt-1">Manage users, offers, requests, and barters</p>
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard title="Total Users" value={users.length} icon={Users} />
              <StatCard title="Total Offers" value={offers.length} icon={Package} />
              <StatCard title="Total Requests" value={requests.length} icon={Search} />
              <StatCard title="Total Barters" value={proposals.length} icon={MessageSquare} />
            </div>

            <Tabs defaultValue="users">
              <TabsList className="mb-6">
                <TabsTrigger value="users" data-testid="tab-admin-users">
                  <Users className="w-4 h-4 mr-2" />
                  Users ({users.length})
                </TabsTrigger>
                <TabsTrigger value="offers" data-testid="tab-admin-offers">
                  <Package className="w-4 h-4 mr-2" />
                  Offers ({offers.length})
                </TabsTrigger>
                <TabsTrigger value="requests" data-testid="tab-admin-requests">
                  <Search className="w-4 h-4 mr-2" />
                  Requests ({requests.length})
                </TabsTrigger>
                <TabsTrigger value="proposals" data-testid="tab-admin-proposals">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Barters ({proposals.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="users">
                <Card>
                  <CardHeader>
                    <CardTitle>All Users</CardTitle>
                    <CardDescription>Manage community members</CardDescription>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    {users.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No users found
                      </div>
                    ) : (
                      <UsersTable users={users} />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="offers">
                <Card>
                  <CardHeader>
                    <CardTitle>All Offers</CardTitle>
                    <CardDescription>View all community offers</CardDescription>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    {offers.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No offers found
                      </div>
                    ) : (
                      <OffersTable offers={offers} />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="requests">
                <Card>
                  <CardHeader>
                    <CardTitle>All Requests</CardTitle>
                    <CardDescription>View all community requests</CardDescription>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    {requests.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No requests found
                      </div>
                    ) : (
                      <RequestsTable requests={requests} />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="proposals">
                <Card>
                  <CardHeader>
                    <CardTitle>All Barter Proposals</CardTitle>
                    <CardDescription>View all barter exchanges</CardDescription>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    {proposals.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No barter proposals found
                      </div>
                    ) : (
                      <ProposalsTable proposals={proposals} />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </AppLayout>
  );
}
