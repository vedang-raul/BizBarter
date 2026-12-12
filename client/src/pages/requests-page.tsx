import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  MapPin,
  Globe,
  DollarSign,
  Loader2,
  ArrowLeft,
  Filter,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Request } from "@shared/schema";
import { CATEGORIES } from "@shared/schema";
import { LocationPicker } from "@/components/location-picker";
import { isValidCountry, isValidCity } from "@/lib/countries";

const requestSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  categories: z.array(z.string()).min(1, "Please select at least one category"),
  estimatedValue: z.string().optional(),
  isRemoteFriendly: z.boolean().default(true),
  city: z.string().optional().refine(
    (v) => !v || isValidCity(v),
    "City name should only contain letters, spaces, hyphens, or apostrophes"
  ),
  country: z.string().optional().refine(
    (v) => !v || isValidCountry(v),
    "Please select a valid country"
  ),
});

type RequestFormData = z.infer<typeof requestSchema>;

function RequestForm({ 
  request, 
  onSuccess 
}: { 
  request?: Request; 
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      title: request?.title || "",
      description: request?.description || "",
      categories: request?.categories || [],
      estimatedValue: request?.estimatedValue?.toString() || "",
      isRemoteFriendly: request?.isRemoteFriendly ?? true,
      city: request?.city || user?.city || "",
      country: request?.country || user?.country || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: RequestFormData) => {
      const payload = {
        ...data,
        estimatedValue: data.estimatedValue ? parseInt(data.estimatedValue) : null,
        userId: user!.id,
        active: true,
      };
      const res = await apiRequest("POST", "/api/requests", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      toast({ title: "Request created successfully!" });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create request", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: RequestFormData) => {
      const payload = {
        ...data,
        estimatedValue: data.estimatedValue ? parseInt(data.estimatedValue) : null,
      };
      const res = await apiRequest("PATCH", `/api/requests/${request!.id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      toast({ title: "Request updated successfully!" });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update request", description: error.message, variant: "destructive" });
    },
  });

  const onSubmit = (data: RequestFormData) => {
    if (request) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title *</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Website Development Help" {...field} data-testid="input-request-title" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description *</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe what you need in detail..." 
                  className="min-h-[100px]"
                  {...field} 
                  data-testid="input-request-description"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="categories"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categories * <span className="text-muted-foreground font-normal">(select all that apply)</span></FormLabel>
              <FormControl>
                <div className="flex flex-wrap gap-2 pt-1">
                  {CATEGORIES.map((cat) => {
                    const selected = field.value.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          const next = selected
                            ? field.value.filter((c) => c !== cat)
                            : [...field.value, cat];
                          field.onChange(next);
                        }}
                        className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                          selected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="estimatedValue"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Estimated Value ($)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 500"
                  {...field}
                  data-testid="input-request-value"
                />
              </FormControl>
              <FormDescription>Optional dollar equivalent</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <LocationPicker
          country={form.watch("country")}
          city={form.watch("city")}
          onCountryChange={(v) => form.setValue("country", v, { shouldValidate: true })}
          onCityChange={(v) => form.setValue("city", v, { shouldValidate: true })}
        />

        <FormField
          control={form.control}
          name="isRemoteFriendly"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Remote Friendly</FormLabel>
                <FormDescription>
                  Can this service be provided remotely?
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="switch-request-remote"
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex gap-3 pt-4">
          <Button type="submit" disabled={isPending} data-testid="button-request-submit">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {request ? "Updating..." : "Creating..."}
              </>
            ) : (
              request ? "Update Request" : "Create Request"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function RequestCard({ request, onEdit }: { request: Request; onEdit: (request: Request) => void }) {
  const { toast } = useToast();

  const toggleMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/requests/${request.id}`, { active: !request.active });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      toast({ title: request.active ? "Request deactivated" : "Request activated" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/requests/${request.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      toast({ title: "Request deleted" });
    },
  });

  return (
    <Card className={`hover-elevate ${!request.active ? "opacity-60" : ""}`} data-testid={`card-request-${request.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {(request.categories ?? []).map((cat) => (
                <Badge key={cat} variant="secondary">{cat}</Badge>
              ))}
              {!request.active && <Badge variant="outline">Inactive</Badge>}
            </div>
            <CardTitle className="text-lg line-clamp-1">{request.title}</CardTitle>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid={`button-request-menu-${request.id}`}>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(request)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toggleMutation.mutate()}>
                {request.active ? "Deactivate" : "Activate"}
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="text-destructive focus:text-destructive"
                onClick={() => deleteMutation.mutate()}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {request.description}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
          {request.estimatedValue && (
            <span className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {request.estimatedValue}
            </span>
          )}
          {request.isRemoteFriendly && (
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3" />
              Remote OK
            </span>
          )}
          {(request.city || request.country) && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {[request.city, request.country].filter(Boolean).join(", ")}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function RequestsListPage() {
  const [editingRequest, setEditingRequest] = useState<Request | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filterCat, setFilterCat] = useState<string | null>(null);

  const { data: allRequests = [], isLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
  });
  const requests = filterCat
    ? allRequests.filter((r) => (r.categories ?? []).includes(filterCat))
    : allRequests;

  return (
    <AppLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">My Requests</h1>
            <p className="text-muted-foreground mt-1">Services and products you need</p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-request">
                <Plus className="mr-2 h-4 w-4" />
                New Request
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Request</DialogTitle>
                <DialogDescription>
                  Tell the community what you need
                </DialogDescription>
              </DialogHeader>
              <RequestForm onSuccess={() => setIsCreateOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-2 flex-wrap mb-6">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <button
            onClick={() => setFilterCat(null)}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              !filterCat ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(filterCat === cat ? null : cat)}
              className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                filterCat === cat ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-20 mb-2" />
                  <Skeleton className="h-6 w-48" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-12 w-full mb-4" />
                  <Skeleton className="h-4 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : requests.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">No requests yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start by creating your first request to let the community know what you need
              </p>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Request
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} onEdit={setEditingRequest} />
            ))}
          </div>
        )}

        <Dialog open={!!editingRequest} onOpenChange={(open) => !open && setEditingRequest(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Request</DialogTitle>
              <DialogDescription>
                Update your request details
              </DialogDescription>
            </DialogHeader>
            {editingRequest && (
              <RequestForm request={editingRequest} onSuccess={() => setEditingRequest(null)} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}

function NewRequestPage() {
  const [, setLocation] = useLocation();

  return (
    <AppLayout>
      <div className="p-6 max-w-2xl mx-auto">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => setLocation("/app/requests")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Requests
        </Button>
        
        <Card>
          <CardHeader>
            <CardTitle>Create New Request</CardTitle>
            <CardDescription>
              Tell the community what you need
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RequestForm onSuccess={() => setLocation("/app/requests")} />
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

export default function RequestsPage() {
  const [location] = useLocation();

  if (location === "/app/requests/new") {
    return <NewRequestPage />;
  }

  return <RequestsListPage />;
}
