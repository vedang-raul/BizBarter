import { db } from "./db";
import { users, offers, requests, barterProposals, messages } from "@shared/schema";
import { hashPassword } from "./auth";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Starting database seed...");

  // Check if we already have seeded data
  const existingUsers = await db.select().from(users);
  if (existingUsers.length > 5) {
    console.log("Database already has sufficient data. Skipping seed.");
    return;
  }

  // Create sample users
  const sampleUsers = [
    {
      username: "sarah_designer",
      email: "sarah@designstudio.com",
      password: await hashPassword("Demo123!"),
      name: "Sarah Chen",
      companyName: "Chen Design Studio",
      role: "Founder",
      about: "Creative director with 10+ years of experience in brand identity and UI/UX design. Love helping startups build memorable brands.",
      skills: "Brand Identity, UI/UX Design, Web Design, Logo Design",
      city: "San Francisco",
      country: "USA",
      website: "https://chendesign.co",
      isAdmin: false,
    },
    {
      username: "mike_dev",
      email: "mike@techforge.io",
      password: await hashPassword("Demo123!"),
      name: "Mike Rodriguez",
      companyName: "TechForge Solutions",
      role: "Freelancer",
      about: "Full-stack developer specializing in React, Node.js, and cloud architecture. Building MVPs and scaling startups since 2015.",
      skills: "React, Node.js, TypeScript, AWS, PostgreSQL",
      city: "Austin",
      country: "USA",
      website: "https://techforge.io",
      isAdmin: false,
    },
    {
      username: "emma_marketing",
      email: "emma@growthlab.co",
      password: await hashPassword("Demo123!"),
      name: "Emma Thompson",
      companyName: "GrowthLab Marketing",
      role: "Small Business Owner",
      about: "Digital marketing strategist helping B2B SaaS companies grow. Expert in content marketing, SEO, and paid acquisition.",
      skills: "Content Marketing, SEO, Google Ads, Social Media, Analytics",
      city: "New York",
      country: "USA",
      linkedin: "https://linkedin.com/in/emmathompson",
      isAdmin: false,
    },
    {
      username: "alex_photo",
      email: "alex@shuttercraft.com",
      password: await hashPassword("Demo123!"),
      name: "Alex Rivera",
      companyName: "ShutterCraft Photography",
      role: "Freelancer",
      about: "Professional photographer specializing in product photography and lifestyle shoots for e-commerce brands.",
      skills: "Product Photography, Lifestyle Photography, Photo Editing, Video",
      city: "Los Angeles",
      country: "USA",
      website: "https://shuttercraft.com",
      isAdmin: false,
    },
    {
      username: "david_legal",
      email: "david@startuplaw.co",
      password: await hashPassword("Demo123!"),
      name: "David Kim",
      companyName: "Startup Law Advisors",
      role: "Consultant",
      about: "Startup attorney with focus on incorporation, contracts, and IP protection. Helped 200+ startups with their legal needs.",
      skills: "Contract Law, IP Protection, Incorporation, Employment Law",
      city: "Seattle",
      country: "USA",
      linkedin: "https://linkedin.com/in/davidkim",
      isAdmin: false,
    },
    {
      username: "lisa_finance",
      email: "lisa@numberswise.com",
      password: await hashPassword("Demo123!"),
      name: "Lisa Patel",
      companyName: "NumbersWise Consulting",
      role: "Consultant",
      about: "CPA and financial consultant helping startups with bookkeeping, tax planning, and fundraising prep.",
      skills: "Bookkeeping, Tax Planning, Financial Modeling, Fundraising",
      city: "Chicago",
      country: "USA",
      website: "https://numberswise.com",
      isAdmin: false,
    },
    {
      username: "admin",
      email: "admin@bizbarter.com",
      password: await hashPassword("Admin123!"),
      name: "BizBarter Admin",
      companyName: "BizBarter",
      role: "Founder",
      about: "Platform administrator",
      skills: "Platform Management",
      city: "San Francisco",
      country: "USA",
      isAdmin: true,
    },
  ];

  const createdUsers: { id: number; name: string }[] = [];
  
  for (const userData of sampleUsers) {
    const existing = await db.select().from(users).where(eq(users.username, userData.username));
    if (existing.length === 0) {
      const [newUser] = await db.insert(users).values(userData).returning();
      createdUsers.push({ id: newUser.id, name: newUser.name });
      console.log(`Created user: ${newUser.name}`);
    } else {
      createdUsers.push({ id: existing[0].id, name: existing[0].name });
      console.log(`User already exists: ${existing[0].name}`);
    }
  }

  // Create sample offers
  const sampleOffers = [
    {
      userId: createdUsers[0].id, // Sarah - Designer
      title: "Brand Identity Design Package",
      description: "Complete brand identity including logo design, color palette, typography, and brand guidelines. Includes 3 logo concepts, unlimited revisions, and final deliverables in all formats.",
      category: "Design",
      estimatedValue: 2500,
      isRemoteFriendly: true,
      city: "San Francisco",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[0].id, // Sarah
      title: "UI/UX Design for Web Apps",
      description: "User interface design for web applications including wireframes, mockups, and interactive prototypes. Figma deliverables with component library.",
      category: "Design",
      estimatedValue: 1500,
      isRemoteFriendly: true,
      active: true,
    },
    {
      userId: createdUsers[1].id, // Mike - Developer
      title: "React/Node.js MVP Development",
      description: "Full-stack MVP development using React, Node.js, and PostgreSQL. Includes deployment to AWS or Vercel. Perfect for validating your startup idea.",
      category: "Development",
      estimatedValue: 5000,
      isRemoteFriendly: true,
      city: "Austin",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[1].id, // Mike
      title: "Website Bug Fixes & Optimization",
      description: "Fix bugs, improve performance, and optimize your existing web application. Includes code review and recommendations.",
      category: "Development",
      estimatedValue: 800,
      isRemoteFriendly: true,
      active: true,
    },
    {
      userId: createdUsers[2].id, // Emma - Marketing
      title: "Content Marketing Strategy",
      description: "Comprehensive content marketing strategy including content calendar, keyword research, and distribution plan. 3-month roadmap for B2B SaaS.",
      category: "Marketing",
      estimatedValue: 2000,
      isRemoteFriendly: true,
      city: "New York",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[2].id, // Emma
      title: "SEO Audit & Implementation",
      description: "Technical SEO audit with actionable recommendations. Includes on-page optimization, site structure analysis, and competitor research.",
      category: "Marketing",
      estimatedValue: 1200,
      isRemoteFriendly: true,
      active: true,
    },
    {
      userId: createdUsers[3].id, // Alex - Photography
      title: "Product Photography Session",
      description: "Professional product photography including 20 edited images. Perfect for e-commerce, Amazon, or marketing materials. Studio or on-location.",
      category: "Photography",
      estimatedValue: 600,
      isRemoteFriendly: false,
      city: "Los Angeles",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[4].id, // David - Legal
      title: "Startup Incorporation Package",
      description: "Delaware C-Corp or LLC formation including operating agreement, bylaws, and initial board resolutions. Includes founder agreement template.",
      category: "Legal",
      estimatedValue: 1500,
      isRemoteFriendly: true,
      city: "Seattle",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[4].id, // David
      title: "Contract Review & Drafting",
      description: "Review and draft business contracts including service agreements, NDAs, and partnership agreements. Quick turnaround.",
      category: "Legal",
      estimatedValue: 500,
      isRemoteFriendly: true,
      active: true,
    },
    {
      userId: createdUsers[5].id, // Lisa - Finance
      title: "Startup Financial Model",
      description: "Build a comprehensive financial model for fundraising including revenue projections, cost structure, and investor-ready metrics.",
      category: "Finance",
      estimatedValue: 1800,
      isRemoteFriendly: true,
      city: "Chicago",
      country: "USA",
      active: true,
    },
  ];

  const createdOffers: { id: number; userId: number; title: string }[] = [];
  
  for (const offerData of sampleOffers) {
    const [newOffer] = await db.insert(offers).values(offerData).returning();
    createdOffers.push({ id: newOffer.id, userId: newOffer.userId, title: newOffer.title });
    console.log(`Created offer: ${newOffer.title}`);
  }

  // Create sample requests
  const sampleRequests = [
    {
      userId: createdUsers[1].id, // Mike needs design
      title: "Logo & Brand Design Needed",
      description: "Looking for a talented designer to create a modern, tech-focused brand identity for my dev agency. Need logo, colors, and basic guidelines.",
      category: "Design",
      estimatedValue: 1500,
      isRemoteFriendly: true,
      city: "Austin",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[0].id, // Sarah needs development
      title: "Portfolio Website Development",
      description: "Need a developer to build a custom portfolio website. Should be fast, responsive, and include a blog. Preferably React/Next.js.",
      category: "Development",
      estimatedValue: 2000,
      isRemoteFriendly: true,
      city: "San Francisco",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[3].id, // Alex needs marketing
      title: "Social Media Marketing Help",
      description: "Looking for marketing expertise to grow my photography business on Instagram and Pinterest. Need content strategy and growth tactics.",
      category: "Marketing",
      estimatedValue: 800,
      isRemoteFriendly: true,
      city: "Los Angeles",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[2].id, // Emma needs legal
      title: "Client Contract Templates",
      description: "Need legally sound contract templates for my marketing agency. Including MSA, SOW, and NDA templates.",
      category: "Legal",
      estimatedValue: 600,
      isRemoteFriendly: true,
      city: "New York",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[4].id, // David needs finance
      title: "Bookkeeping Setup",
      description: "Need help setting up QuickBooks and organizing finances for my law practice. Monthly bookkeeping support preferred.",
      category: "Finance",
      estimatedValue: 500,
      isRemoteFriendly: true,
      city: "Seattle",
      country: "USA",
      active: true,
    },
    {
      userId: createdUsers[5].id, // Lisa needs photography
      title: "Professional Headshots",
      description: "Looking for professional headshots for my consulting website and LinkedIn. Modern, approachable style.",
      category: "Photography",
      estimatedValue: 300,
      isRemoteFriendly: false,
      city: "Chicago",
      country: "USA",
      active: true,
    },
  ];

  const createdRequests: { id: number; userId: number; title: string }[] = [];
  
  for (const requestData of sampleRequests) {
    const [newRequest] = await db.insert(requests).values(requestData).returning();
    createdRequests.push({ id: newRequest.id, userId: newRequest.userId, title: newRequest.title });
    console.log(`Created request: ${newRequest.title}`);
  }

  // Create sample barter proposals
  const sampleProposals = [
    {
      initiatorId: createdUsers[1].id, // Mike
      recipientId: createdUsers[0].id, // Sarah
      initiatorOfferId: createdOffers.find(o => o.userId === createdUsers[1].id && o.title.includes("MVP"))?.id,
      recipientOfferId: createdOffers.find(o => o.userId === createdUsers[0].id && o.title.includes("Brand Identity"))?.id,
      message: "Hi Sarah! I love your design work. I'd like to propose a barter - my MVP development services for your brand identity package. I think we could create something amazing together!",
      status: "PENDING",
    },
    {
      initiatorId: createdUsers[2].id, // Emma
      recipientId: createdUsers[4].id, // David
      initiatorOfferId: createdOffers.find(o => o.userId === createdUsers[2].id && o.title.includes("Content"))?.id,
      recipientOfferId: createdOffers.find(o => o.userId === createdUsers[4].id && o.title.includes("Contract"))?.id,
      message: "Hi David! Your contract expertise would be perfect for my agency. I can offer my content marketing strategy in exchange. Interested?",
      status: "ACCEPTED",
    },
    {
      initiatorId: createdUsers[3].id, // Alex
      recipientId: createdUsers[5].id, // Lisa
      initiatorOfferId: createdOffers.find(o => o.userId === createdUsers[3].id && o.title.includes("Product Photography"))?.id,
      recipientRequestId: createdRequests.find(r => r.userId === createdUsers[5].id && r.title.includes("Headshots"))?.id,
      message: "Lisa, I saw you need professional headshots! I'd love to do a headshot session for you. In exchange, could you help me with financial modeling for my photography business?",
      status: "COMPLETED",
    },
  ];

  const createdProposals: { id: number }[] = [];
  
  for (const proposalData of sampleProposals) {
    if (proposalData.initiatorOfferId || proposalData.recipientOfferId) {
      const [newProposal] = await db.insert(barterProposals).values(proposalData as any).returning();
      createdProposals.push({ id: newProposal.id });
      console.log(`Created barter proposal #${newProposal.id}`);
    }
  }

  // Create sample messages for accepted/completed proposals
  if (createdProposals.length >= 2) {
    const sampleMessages = [
      {
        barterProposalId: createdProposals[1].id,
        senderId: createdUsers[4].id, // David
        content: "This sounds like a great trade! I've been meaning to improve my content marketing. Let's do it!",
      },
      {
        barterProposalId: createdProposals[1].id,
        senderId: createdUsers[2].id, // Emma
        content: "Awesome! I'll start putting together a content strategy outline. When works for you to discuss your contract needs?",
      },
    ];

    for (const messageData of sampleMessages) {
      await db.insert(messages).values(messageData);
      console.log(`Created message in proposal #${messageData.barterProposalId}`);
    }
  }

  console.log("\nDatabase seeding completed successfully!");
  console.log("\nDemo accounts created:");
  console.log("- Admin: admin / Admin123!");
  console.log("- Designer: sarah_designer / Demo123!");
  console.log("- Developer: mike_dev / Demo123!");
  console.log("- Marketing: emma_marketing / Demo123!");
  console.log("- Photography: alex_photo / Demo123!");
  console.log("- Legal: david_legal / Demo123!");
  console.log("- Finance: lisa_finance / Demo123!");
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  });
