import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Review } from "@shared/schema";

interface ReviewDialogProps {
  proposalId: number;
  recipientName: string;
  trigger: React.ReactNode;
}

export function ReviewDialog({ proposalId, recipientName, trigger }: ReviewDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const { toast } = useToast();

  const { data: existingReview } = useQuery<Review | null>({
    queryKey: ["/api/barter-proposals", proposalId, "my-review"],
  });

  const submitReviewMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/barter-proposals/${proposalId}/reviews`, {
        rating,
        comment,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/barter-proposals", proposalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/barter-proposals", proposalId, "my-review"] });
      toast({ title: "Review submitted!", description: "Thank you for your feedback." });
      setIsOpen(false);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to submit review", description: error.message, variant: "destructive" });
    },
  });

  if (existingReview) {
    return (
      <div className="p-4 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-4 w-4 ${
                star <= existingReview.rating
                  ? "text-amber-500 fill-amber-500"
                  : "text-muted-foreground"
              }`}
            />
          ))}
        </div>
        {existingReview.comment && (
          <p className="text-sm text-muted-foreground">{existingReview.comment}</p>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          You submitted this review on {new Date(existingReview.createdAt!).toLocaleDateString()}
        </p>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Review {recipientName}</DialogTitle>
          <DialogDescription>
            Share your experience working with {recipientName} on this barter.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Rating</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="p-1 transition-transform hover:scale-110"
                  data-testid={`button-rating-star-${star}`}
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= (hoveredRating || rating)
                        ? "text-amber-500 fill-amber-500"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating === 0 && (
              <p className="text-xs text-muted-foreground mt-1">Click to rate</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Comment (optional)</label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Share details about your experience with ${recipientName}...`}
              className="min-h-[100px]"
              data-testid="input-review-comment"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => submitReviewMutation.mutate()}
            disabled={rating === 0 || submitReviewMutation.isPending}
            data-testid="button-submit-review"
          >
            {submitReviewMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : null}
            Submit Review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface UserRatingDisplayProps {
  userId: number;
  showLabel?: boolean;
}

export function UserRatingDisplay({ userId, showLabel = false }: UserRatingDisplayProps) {
  const { data: rating } = useQuery<{ averageRating: number; totalReviews: number }>({
    queryKey: ["/api/users", userId, "rating"],
  });

  if (!rating || rating.totalReviews === 0) {
    return showLabel ? (
      <span className="text-xs text-muted-foreground">No reviews yet</span>
    ) : null;
  }

  return (
    <div className="flex items-center gap-1">
      <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
      <span className="text-sm font-medium">{rating.averageRating}</span>
      <span className="text-xs text-muted-foreground">
        ({rating.totalReviews} review{rating.totalReviews !== 1 ? "s" : ""})
      </span>
    </div>
  );
}
