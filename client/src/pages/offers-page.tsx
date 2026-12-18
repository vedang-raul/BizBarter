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
  Package,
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
import type { Offer } from "@shared/schema";
import { CATEGORIES } from "@shared/schema";
import { LocationPicker } from "@/components/location-picker";
import { isValidCountry, isValidCity } from "@/lib/countries";
import { OfferImageGallery } from "@/components/offer-image-gallery";

const MAX_OFFER_IMAGES = 5;
const MAX_OFFER_IMAGE_BYTES = 2 * 1024 * 1024;

const offerSchema = z.object({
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

type OfferFormData = z.infer<typeof offerSchema>;

function OfferForm({ 
  offer, 
  onSuccess 
}: { 
  offer?: Offer; 
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [images, setImages] = useState<string[]>(offer?.images ?? []);
  const [isReadingImages, setIsReadingImages] = useState(false);

  const form = useForm<OfferFormData>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      title: offer?.title || "",
      description: offer?.description || "",
      categories: offer?.categories || [],
      estimatedValue: offer?.estimatedValue?.toString() || "",
      isRemoteFriendly: offer?.isRemoteFriendly ?? true,
      city: offer?.city || user?.city || "",
      country: offer?.country || user?.country || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: OfferFormData) => {
      const payload = {
        ...data,
        estimatedValue: data.estimatedValue ? parseInt(data.estimatedValue) : null,
        userId: user!.id,
        active: true,
        images,
      };
      const res = await apiRequest("POST", "/api/offers", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/offers"] });
      toast({ title: "Offer created successfully!" });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create offer", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: OfferFormData) => {
      const payload = {
        ...data,
        estimatedValue: data.estimatedValue ? parseInt(data.estimatedValue) : null,
        images,
      };
      const res = await apiRequest("PATCH", `/api/offers/${offer!.id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/offers"] });
      toast({ title: "Offer updated successfully!" });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update offer", description: error.message, variant: "destructive" });
    },
  });

  const onSubmit = (data: OfferFormData) => {
    if (offer) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending || isReadingImages;

  const handleImageSelection = async (files: FileList | null) => {
    if (!files?.length) return;

    const selectedFiles = Array.from(files);
    const availableSlots = MAX_OFFER_IMAGES - images.length;
    if (availableSlots <= 0) {
      toast({
        title: "Image limit reached",
        description: `You can attach up to ${MAX_OFFER_IMAGES} images`,
        variant: "destructive",
      });
      return;
    }

    const validFiles = selectedFiles
      .slice(0, availableSlots)
      .filter((file) => {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          toast({
            title: "Unsupported image",
            description: `${file.name} is not a JPEG, PNG, or WebP image`,
            variant: "destructive",
          });
          return false;
        }
        if (file.size > MAX_OFFER_IMAGE_BYTES) {
          toast({
            title: "Image too large",
            description: `${file.name} must be 2 MB or smaller`,
            variant: "destructive",
          });
          return false;
        }
        return true;
      });

    setIsReadingImages(true);
    try {
      const dataUrls = await Promise.all(
        validFiles.map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = () => reject(reader.error);
              reader.readAsDataURL(file);
            }),
        ),
      );
      setImages((current) => [...current, ...dataUrls]);
    } catch {
      toast({
        title: "Failed to read image",
        description: "Please choose the image again",
        variant: "destructive",
      });
    } finally {
      setIsReadingImages(false);
    }
  };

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
                <Input placeholder="e.g., Logo Design & Brand Identity" {...field} data-testid="input-offer-title" />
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
                  placeholder="Describe what you're offering in detail..." 
                  className="min-h-[100px]"
                  {...field} 
                  data-testid="input-offer-description"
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
                  data-testid="input-offer-value"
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

        <div className="space-y-3">
          <div>
            <FormLabel>Images</FormLabel>
            <FormDescription>
              Add up to {MAX_OFFER_IMAGES} JPEG, PNG, or WebP images (2 MB each)
            </FormDescription>
          </div>
          <Input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={isReadingImages || images.length >= MAX_OFFER_IMAGES}
            onChange={(event) => {
              void handleImageSelection(event.target.files);
              event.target.value = "";
            }}
            data-testid="input-offer-images"
          />
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((image, index) => (
                <div key={`${index}-${image.slice(0, 32)}`} className="relative">
                  <img
                    src={image}
                    alt={`Offer image ${index + 1}`}
                    className="h-28 w-full rounded-md object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute right-1 top-1 h-7 px-2"
                    onClick={() => setImages((current) => current.filter((_, i) => i !== index))}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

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
                  data-testid="switch-offer-remote"
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex gap-3 pt-4">
          <Button type="submit" disabled={isPending} data-testid="button-offer-submit">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {offer ? "Updating..." : "Creating..."}
              </>
            ) : (
              offer ? "Update Offer" : "Create Offer"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function OfferCard({ offer, onEdit }: { offer: Offer; onEdit: (offer: Offer) => void }) {
  const { toast } = useToast();

  const toggleMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/offers/${offer.id}`, { active: !offer.active });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/offers"] });
      toast({ title: offer.active ? "Offer deactivated" : "Offer activated" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/offers/${offer.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/offers"] });
      toast({ title: "Offer deleted" });
    },
  });

  return (
    <Card className={`hover-elevate ${!offer.active ? "opacity-60" : ""}`} data-testid={`card-offer-${offer.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {(offer.categories ?? []).map((cat) => (
                <Badge key={cat} variant="secondary">{cat}</Badge>
              ))}
              {!offer.active && <Badge variant="outline">Inactive</Badge>}
            </div>
            <CardTitle className="text-lg line-clamp-1">{offer.title}</CardTitle>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid={`button-offer-menu-${offer.id}`}>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(offer)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toggleMutation.mutate()}>
                {offer.active ? "Deactivate" : "Activate"}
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
        <OfferImageGallery images={offer.images} className="mb-4" />
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {offer.description}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
          {offer.estimatedValue && (
            <span className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {offer.estimatedValue}
            </span>
          )}
          {offer.isRemoteFriendly && (
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3" />
              Remote OK
            </span>
          )}
          {(offer.city || offer.country) && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {[offer.city, offer.country].filter(Boolean).join(", ")}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function OffersListPage() {
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filterCat, setFilterCat] = useState<string | null>(null);

  const { data: allOffers = [], isLoading } = useQuery<Offer[]>({
    queryKey: ["/api/offers"],
  });
  const offers = filterCat
    ? allOffers.filter((o) => (o.categories ?? []).includes(filterCat))
    : allOffers;

  return (
    <AppLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">My Offers</h1>
            <p className="text-muted-foreground mt-1">Services and products you can provide</p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-offer">
                <Plus className="mr-2 h-4 w-4" />
                New Offer
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Offer</DialogTitle>
                <DialogDescription>
                  Share what you can provide to other community members
                </DialogDescription>
              </DialogHeader>
              <OfferForm onSuccess={() => setIsCreateOpen(false)} />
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
        ) : offers.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">No offers yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start by creating your first offer to share with the community
              </p>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Offer
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} onEdit={setEditingOffer} />
            ))}
          </div>
        )}

        <Dialog open={!!editingOffer} onOpenChange={(open) => !open && setEditingOffer(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Offer</DialogTitle>
              <DialogDescription>
                Update your offer details
              </DialogDescription>
            </DialogHeader>
            {editingOffer && (
              <OfferForm offer={editingOffer} onSuccess={() => setEditingOffer(null)} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}

function NewOfferPage() {
  const [, setLocation] = useLocation();

  return (
    <AppLayout>
      <div className="p-6 max-w-2xl mx-auto">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => setLocation("/app/offers")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Offers
        </Button>
        
        <Card>
          <CardHeader>
            <CardTitle>Create New Offer</CardTitle>
            <CardDescription>
              Share what you can provide to other community members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <OfferForm onSuccess={() => setLocation("/app/offers")} />
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

export default function OffersPage() {
  const [location] = useLocation();

  if (location === "/app/offers/new") {
    return <NewOfferPage />;
  }

  return <OffersListPage />;
}
