import { db } from "./db";
import { offers, requests, users, type Offer, type Request, type User } from "@shared/schema";
import { eq, ne, and } from "drizzle-orm";

interface MatchScore {
  score: number;
  reasons: string[];
}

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
  user: Pick<User, "id" | "name" | "role" | "city" | "country">;
  score: number;
  reasons: string[];
}

// Category match scoring (40% weight = 40 points max)
function calculateCategoryMatch(cats1: string[], cats2: string[]): MatchScore {
  const set1 = new Set(cats1);
  const set2 = new Set(cats2);
  const overlap = [...set1].filter((c) => set2.has(c));
  if (overlap.length > 0) {
    return { score: 40, reasons: [`Matching categor${overlap.length > 1 ? "ies" : "y"}: ${overlap.join(", ")}`] };
  }

  const relatedCategories: Record<string, string[]> = {
    "Design": ["Development", "Tech", "Marketing", "Photography"],
    "Development": ["Design", "Tech", "Marketing"],
    "Tech": ["Development", "Design", "Admin", "Operations"],
    "Marketing": ["Design", "Writing", "Photography", "Consumer Products"],
    "Legal": ["Finance", "Admin", "Operations"],
    "Finance": ["Legal", "Admin", "Coaching"],
    "Photography": ["Design", "Marketing", "Writing"],
    "Writing": ["Marketing", "Design"],
    "Coaching": ["Finance", "Admin", "Operations"],
    "Admin": ["Legal", "Finance", "Coaching", "Operations"],
    "Operations": ["Admin", "Tech", "Legal", "Coaching"],
    "Consumer Products": ["Marketing", "Other"],
    "Other": [],
  };

  for (const c1 of cats1) {
    const related = relatedCategories[c1] || [];
    if (cats2.some((c2) => related.includes(c2))) {
      return { score: 20, reasons: ["Related categories"] };
    }
  }

  return { score: 0, reasons: [] };
}

// Location match scoring (30% weight = 30 points max)
function calculateLocationMatch(
  item1: { city?: string | null; country?: string | null; isRemoteFriendly?: boolean | null },
  item2: { city?: string | null; country?: string | null; isRemoteFriendly?: boolean | null }
): MatchScore {
  const reasons: string[] = [];
  let score = 0;
  
  // Same city (highest priority)
  if (item1.city && item2.city && item1.city.toLowerCase() === item2.city.toLowerCase()) {
    score = 30;
    reasons.push("Same city");
    return { score, reasons };
  }
  
  // Same country
  if (item1.country && item2.country && item1.country.toLowerCase() === item2.country.toLowerCase()) {
    score = 20;
    reasons.push("Same country");
    return { score, reasons };
  }
  
  // Both are remote-friendly (good for remote work)
  if (item1.isRemoteFriendly && item2.isRemoteFriendly) {
    score = 25;
    reasons.push("Both remote-friendly");
    return { score, reasons };
  }
  
  // At least one is remote-friendly
  if (item1.isRemoteFriendly || item2.isRemoteFriendly) {
    score = 15;
    reasons.push("Remote option available");
    return { score, reasons };
  }
  
  return { score: 0, reasons: [] };
}

// Value match scoring (30% weight = 30 points max)
function calculateValueMatch(value1?: number | null, value2?: number | null): MatchScore {
  if (!value1 || !value2) {
    return { score: 15, reasons: ["Values not specified"] };
  }
  
  const ratio = Math.min(value1, value2) / Math.max(value1, value2);
  
  if (ratio >= 0.9) {
    return { score: 30, reasons: ["Similar estimated value"] };
  } else if (ratio >= 0.7) {
    return { score: 22, reasons: ["Close estimated value"] };
  } else if (ratio >= 0.5) {
    return { score: 15, reasons: ["Comparable estimated value"] };
  } else if (ratio >= 0.3) {
    return { score: 8, reasons: ["Different estimated values"] };
  }
  
  return { score: 0, reasons: [] };
}

export async function findMatches(userId: number, limit: number = 10): Promise<BarterMatch[]> {
  // Get user's active offers and requests
  const userOffers = await db
    .select()
    .from(offers)
    .where(and(eq(offers.userId, userId), eq(offers.active, true)));
    
  const userRequests = await db
    .select()
    .from(requests)
    .where(and(eq(requests.userId, userId), eq(requests.active, true)));
  
  // Get all other users' offers and requests
  const otherOffers = await db
    .select({
      id: offers.id,
      userId: offers.userId,
      title: offers.title,
      description: offers.description,
      categories: offers.categories,
      estimatedValue: offers.estimatedValue,
      isRemoteFriendly: offers.isRemoteFriendly,
      city: offers.city,
      country: offers.country,
      active: offers.active,
      createdAt: offers.createdAt,
      updatedAt: offers.updatedAt,
      user: {
        id: users.id,
        name: users.name,
        role: users.role,
        city: users.city,
        country: users.country,
      },
    })
    .from(offers)
    .innerJoin(users, eq(offers.userId, users.id))
    .where(and(ne(offers.userId, userId), eq(offers.active, true)));

  const otherRequests = await db
    .select({
      id: requests.id,
      userId: requests.userId,
      title: requests.title,
      description: requests.description,
      categories: requests.categories,
      estimatedValue: requests.estimatedValue,
      isRemoteFriendly: requests.isRemoteFriendly,
      city: requests.city,
      country: requests.country,
      active: requests.active,
      createdAt: requests.createdAt,
      updatedAt: requests.updatedAt,
      user: {
        id: users.id,
        name: users.name,
        role: users.role,
        city: users.city,
        country: users.country,
      },
    })
    .from(requests)
    .innerJoin(users, eq(requests.userId, users.id))
    .where(and(ne(requests.userId, userId), eq(requests.active, true)));

  // Track which users have matches in both directions for mutual detection
  const offerToRequestByUser = new Map<number, BarterMatch[]>();
  const requestToOfferByUser = new Map<number, BarterMatch[]>();
  
  // Match user's offers with others' requests
  for (const myOffer of userOffers) {
    for (const theirRequest of otherRequests) {
      const categoryMatch = calculateCategoryMatch(myOffer.categories ?? [], theirRequest.categories ?? []);
      const locationMatch = calculateLocationMatch(myOffer, theirRequest);
      const valueMatch = calculateValueMatch(myOffer.estimatedValue, theirRequest.estimatedValue);

      const totalScore = categoryMatch.score + locationMatch.score + valueMatch.score;
      const reasons = [...categoryMatch.reasons, ...locationMatch.reasons, ...valueMatch.reasons].filter(Boolean);

      if (totalScore >= 25) {
        const match: BarterMatch = {
          type: "offer-to-request",
          myItem: {
            id: myOffer.id,
            title: myOffer.title,
            categories: myOffer.categories ?? [],
            type: "offer",
          },
          theirItem: {
            id: theirRequest.id,
            title: theirRequest.title,
            categories: theirRequest.categories ?? [],
            type: "request",
          },
          user: theirRequest.user,
          score: totalScore,
          reasons,
        };
        
        if (!offerToRequestByUser.has(theirRequest.user.id)) {
          offerToRequestByUser.set(theirRequest.user.id, []);
        }
        offerToRequestByUser.get(theirRequest.user.id)!.push(match);
      }
    }
  }
  
  // Match user's requests with others' offers
  for (const myRequest of userRequests) {
    for (const theirOffer of otherOffers) {
      const categoryMatch = calculateCategoryMatch(myRequest.categories ?? [], theirOffer.categories ?? []);
      const locationMatch = calculateLocationMatch(myRequest, theirOffer);
      const valueMatch = calculateValueMatch(myRequest.estimatedValue, theirOffer.estimatedValue);

      const totalScore = categoryMatch.score + locationMatch.score + valueMatch.score;
      const reasons = [...categoryMatch.reasons, ...locationMatch.reasons, ...valueMatch.reasons].filter(Boolean);

      if (totalScore >= 25) {
        const match: BarterMatch = {
          type: "request-to-offer",
          myItem: {
            id: myRequest.id,
            title: myRequest.title,
            categories: myRequest.categories ?? [],
            type: "request",
          },
          theirItem: {
            id: theirOffer.id,
            title: theirOffer.title,
            categories: theirOffer.categories ?? [],
            type: "offer",
          },
          user: theirOffer.user,
          score: totalScore,
          reasons,
        };
        
        if (!requestToOfferByUser.has(theirOffer.user.id)) {
          requestToOfferByUser.set(theirOffer.user.id, []);
        }
        requestToOfferByUser.get(theirOffer.user.id)!.push(match);
      }
    }
  }
  
  // Find mutual matches (users where we can help them AND they can help us)
  const mutualUserIds = new Set<number>();
  for (const userId of offerToRequestByUser.keys()) {
    if (requestToOfferByUser.has(userId)) {
      mutualUserIds.add(userId);
    }
  }
  
  // Collect all matches - for mutual users, only include the best match per user
  // to avoid double-counting in statistics
  const allMatches: BarterMatch[] = [];
  const processedMutualUsers = new Set<number>();
  
  // First process offer-to-request matches
  for (const [userId, matches] of offerToRequestByUser) {
    for (const match of matches) {
      if (mutualUserIds.has(userId)) {
        match.type = "mutual";
        match.score += 20;
        if (!match.reasons.includes("Mutual exchange possible")) {
          match.reasons.push("Mutual exchange possible");
        }
        processedMutualUsers.add(userId);
      }
      allMatches.push(match);
    }
  }
  
  // Then process request-to-offer matches (skip mutual users already processed)
  for (const [userId, matches] of requestToOfferByUser) {
    for (const match of matches) {
      if (mutualUserIds.has(userId)) {
        // For mutual users, mark as mutual but note this is a second direction
        match.type = "mutual";
        match.score += 20;
        if (!match.reasons.includes("Mutual exchange possible")) {
          match.reasons.push("Mutual exchange possible");
        }
      }
      allMatches.push(match);
    }
  }
  
  // Sort by score descending
  allMatches.sort((a, b) => b.score - a.score);
  
  // Deduplicate matches (same user + same my item + same their item)
  const seen = new Set<string>();
  const uniqueMatches: BarterMatch[] = [];
  
  for (const match of allMatches) {
    const key = `${match.user.id}-${match.myItem.id}-${match.theirItem.id}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueMatches.push(match);
    }
  }
  
  return uniqueMatches.slice(0, limit);
}

export async function getMatchingSummary(userId: number): Promise<{
  totalMatches: number;
  mutualMatches: number;
  topCategories: string[];
}> {
  const matches = await findMatches(userId, 50);
  
  // Count mutual matches by unique user (not by individual matches)
  const mutualUserIds = new Set<number>();
  for (const match of matches) {
    if (match.type === "mutual") {
      mutualUserIds.add(match.user.id);
    }
  }
  
  // Count categories
  const categoryCounts: Record<string, number> = {};
  for (const match of matches) {
    for (const cat of match.theirItem.categories) {
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    }
  }
  
  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cat]) => cat);
  
  return {
    totalMatches: matches.length,
    mutualMatches: mutualUserIds.size,
    topCategories,
  };
}
