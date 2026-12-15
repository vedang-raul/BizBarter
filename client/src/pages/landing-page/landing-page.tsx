import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import heroImg from "./hero-section.png";
import categoryGoodsImg from "./category-goods.png";
import categoryServicesImg from "./category-services.png";
import categorySpaceImg from "./category-space.png";
import categoryLearningImg from "./category-learning.png";
import chooseConnectImg from "./choose-connect.png";
import chooseTrustImg from "./choose-trust.avif";
import chooseEasyImg from "./choose-easy.avif";

import {
  ArrowRight,
  HandshakeIcon,
  Target,
  MessageSquare,
  Users,
  Briefcase,
  Lightbulb,
  Building2,
  Heart,
  Rocket,
  Shield,
  Quote,
} from "lucide-react";

function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-amber-50 via-white to-teal-50 dark:from-amber-950/20 dark:via-background dark:to-teal-950/20 overflow-hidden py-12 lg:py-0">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Changed to a 2-column grid to fit the 1st image on the right */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column: Text & Buttons */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary font-medium text-sm mb-8">
              <Rocket className="w-4 h-4" />
              Founders Helping Founders
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-foreground leading-tight mb-6">
              Trade Skills, Not Cash.{" "}
              <span className="text-primary">Welcome to BizBarter.</span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto lg:mx-0 mb-10">
              Swap design for legal advice, bookkeeping for marketing,
              development for photography. Join a community of local
              entrepreneurs growing together through exchange.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/auth">
                <Button
                  size="lg"
                  className="w-full sm:w-auto text-base px-8"
                  data-testid="button-join-community"
                >
                  Join the Barter Community
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto text-base px-8"
                  data-testid="button-how-it-works"
                >
                  See How It Works
                </Button>
              </a>
            </div>

            <div className="mt-12 flex flex-wrap justify-center lg:justify-start gap-6 text-muted-foreground">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <span className="text-sm">500+ Active Members</span>
              </div>
              <div className="flex items-center gap-2">
                <img
                  src="/logo/bb3.png"
                  alt="BizBarter Logo"
                  className="w-8 h-8 object-contain"
                />
                <span className="text-sm">1,200+ Successful Barters</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                <span className="text-sm">98% Satisfaction Rate</span>
              </div>
            </div>
          </div>

          {/* Right Column: IMAGE 1 */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/50 bg-background">
              <img
                src={heroImg}
                alt="Founders collaborating and bartering skills"
                className="w-full h-auto object-cover aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// NEW SECTION: Browse Categories (Images 2, 3, 4, 5)
function BrowseCategoriesSection() {
  const categories = [
    {
      title: "Goods",
      description:
        "Trade locally made products, food, or surplus inventory — from handcrafted goods to extra supplies.",
      image: categoryGoodsImg, // <-- REPLACE WITH IMAGE 2 PATH
      href: "/app/community?category=goods",
    },
    {
      title: "Services",
      description:
        "Business, creative, and professional services that help your venture grow.",
      image: categoryServicesImg, // <-- REPLACE WITH IMAGE 3 PATH
      href: "/app/community?category=services",
    },
    {
      title: "Space & Rentals",
      description:
        "Barter for access to event spaces, kitchens, retail pop-ups, or tools you need temporarily.",
      image: categorySpaceImg, // <-- REPLACE WITH IMAGE 4 PATH
      href: "/app/community?category=space",
    },
    {
      title: "Learning & Growth",
      description:
        "Share or join classes, workshops, and mentorship opportunities to build skills and connections.",
      image: categoryLearningImg, // <-- REPLACE WITH IMAGE 5 PATH
      href: "/app/community?category=learning",
    },
  ];

  return (
    <section className="py-20 sm:py-28 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Browse Categories to Barter
          </h2>
          <p className="text-lg text-muted-foreground">
            BizBarter is where local creativity meets practical value. From
            crafted goods to spare time and services, explore categories to turn
            your resources into real opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category) => (
            <Card
              key={category.title}
              className="overflow-hidden flex flex-col hover-elevate"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                <img
                  src={category.image}
                  alt={category.title}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </div>
              <CardContent className="p-6 flex flex-col flex-grow">
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {category.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-6 flex-grow">
                  {category.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      number: 1,
      icon: Target,
      title: "List What You Offer",
      description:
        "Share the skills, services, or products you can provide. From web development to legal consulting, photography to marketing strategy.",
    },
    {
      number: 2,
      icon: MessageSquare,
      title: "Share What You Need",
      description:
        "Tell the community what you're looking for. Whether it's accounting help, brand design, or business coaching.",
    },
    {
      number: 3,
      icon: HandshakeIcon,
      title: "Match, Message & Barter",
      description:
        "Connect with founders who have what you need. Propose trades, discuss details, and create value together.",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-28 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            How BizBarter Works
          </h2>
          <p className="text-lg text-muted-foreground">
            Three simple steps to start trading skills and growing your business
            without burning cash.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step) => (
            <div key={step.number} className="text-center">
              <div className="relative inline-block mb-6">
                <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center">
                  <step.icon className="w-8 h-8 text-accent-foreground" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold text-sm">
                  {step.number}
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                {step.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// NEW SECTION: Why Choose BizBarter (Images 6, 7, 8)
function WhyChooseBizBarterSection() {
  const reasons = [
    {
      title: "Connect & Grow",
      description:
        "Join a vibrant community of local artisans, makers, and entrepreneurs to grow your network & business.",
      image: chooseConnectImg, // <-- REPLACE WITH IMAGE 6 PATH
    },
    {
      title: "Trust & Community",
      description:
        "Exchange with confidence in our verified network of local businesses and creators.",
      image: chooseTrustImg, // <-- REPLACE WITH IMAGE 7 PATH
    },
    {
      title: "Easy Exchange",
      description:
        "Simple and efficient bartering system designed for artisans and small businesses to thrive.",
      image: chooseEasyImg, // <-- REPLACE WITH IMAGE 8 PATH
    },
  ];

  return (
    <section className="py-20 sm:py-28 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Why Choose BizBarter?
          </h2>
          <p className="text-lg text-muted-foreground">
            Our platform is designed to help local businesses and artisans
            connect, collaborate, and exchange value in meaningful ways.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reasons.map((reason) => (
            <Card key={reason.title} className="overflow-hidden hover-elevate">
              <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                <img
                  src={reason.image}
                  alt={reason.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {reason.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {reason.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhoItsForSection() {
  const personas = [
    {
      icon: Lightbulb,
      title: "Solo Founders",
      description:
        "Bootstrap smarter by exchanging skills with other founders who get it.",
    },
    {
      icon: Briefcase,
      title: "Freelancers",
      description:
        "Expand your network and get services you need without dipping into earnings.",
    },
    {
      icon: Rocket,
      title: "Startup Teams",
      description:
        "Stretch your runway by bartering for the expertise your team lacks.",
    },
    {
      icon: Building2,
      title: "Small Businesses",
      description:
        "Build local partnerships and create mutual value in your community.",
    },
  ];

  return (
    <section className="py-20 sm:py-28 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Who BizBarter Is For
          </h2>
          <p className="text-lg text-muted-foreground">
            Whether you're just starting out or scaling up, there's a place for
            you in our community.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {personas.map((persona) => (
            <Card key={persona.title} className="hover-elevate">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <persona.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {persona.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {persona.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyBarterSection() {
  const benefits = [
    {
      icon: Rocket,
      title: "Save Your Runway",
      description:
        "Keep more cash in your business while still getting the help you need to grow.",
    },
    {
      icon: Users,
      title: "Build Real Relationships",
      description:
        "Create lasting partnerships with founders who understand your journey.",
    },
    {
      icon: Heart,
      title: "Create Mutual Value",
      description:
        "Both parties win when you exchange skills. It's growth through collaboration.",
    },
    {
      icon: Shield,
      title: "Trust & Transparency",
      description:
        "Our platform ensures clear communication and fair exchanges every time.",
    },
  ];

  return (
    <section id="why-barter" className="py-20 sm:py-28 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-semibold text-foreground mb-6">
              Why Barter Instead of Cash?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              In the early days of your business, cash is king. But skills?
              Skills are everywhere. Unlock underused capabilities in your
              community and grow together.
            </p>

            <div className="space-y-6">
              {benefits.map((benefit) => (
                <div key={benefit.title} className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
                    <benefit.icon className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <div className="text-center p-8">
                <div className="text-6xl font-bold text-primary mb-2">$0</div>
                <div className="text-xl text-muted-foreground mb-4">
                  spent on services
                </div>
                <div className="text-4xl font-bold text-accent-foreground mb-2">
                  Infinite
                </div>
                <div className="text-lg text-muted-foreground">
                  value created
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const testimonials = [
    {
      quote:
        "I traded my marketing expertise for a complete rebrand. Saved $5,000 and made a great connection with a designer I still work with today.",
      name: "Sarah Chen",
      role: "Founder, GrowthLab Marketing",
      location: "San Francisco, CA",
    },
    {
      quote:
        "As a solo developer, I needed legal help for contracts. Found a startup lawyer who needed a website. We both walked away winners.",
      name: "Marcus Williams",
      role: "Freelance Developer",
      location: "Austin, TX",
    },
    {
      quote:
        "BizBarter helped us stretch our seed funding further. We bartered for accounting, photography, and even office space. Game changer.",
      name: "Elena Rodriguez",
      role: "Co-founder, EcoStart",
      location: "Portland, OR",
    },
  ];

  return (
    <section className="py-20 sm:py-28 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Founders Helping Founders
          </h2>
          <p className="text-lg text-muted-foreground">
            Real stories from entrepreneurs who've grown their businesses
            through bartering.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <Card
              key={testimonial.name}
              className="relative border-l-4 border-l-accent"
            >
              <CardContent className="p-6 sm:p-8">
                <Quote className="w-8 h-8 text-primary/20 mb-4" />
                <p className="text-foreground italic mb-6 leading-relaxed">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-semibold text-sm">
                      {testimonial.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-foreground text-sm">
                      {testimonial.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.role}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.location}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-20 sm:py-28 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground mb-6">
            Ready to Barter Instead of Burn Cash?
          </h2>
          <p className="text-lg text-muted-foreground mb-10">
            Join hundreds of founders, freelancers, and small business owners
            who are growing together through exchange. It's free to join and
            takes less than 2 minutes to get started.
          </p>
          <Link href="/auth">
            <Button
              size="lg"
              className="text-base px-10"
              data-testid="button-get-started"
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-foreground text-background pt-16 pb-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/logo/bb3.png"
                alt="BizBarter Logo"
                className="w-8 h-8 object-contain"
              />
              <span className="text-xl font-semibold">BizBarter</span>
            </div>
            <p className="text-sm text-background">
              The community marketplace for founders helping founders grow
              together.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-background/70">
              <li>
                <a
                  href="#how-it-works"
                  className="hover:text-background transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <Link
                  href="/auth"
                  className="hover:text-background transition-colors"
                >
                  Sign Up
                </Link>
              </li>
              <li>
                <Link
                  href="/auth"
                  className="hover:text-background transition-colors"
                >
                  Log In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-background/70">
              <li>
                <a href="#" className="hover:text-background transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-background transition-colors">
                  Careers
                </a>
              </li>
              <li>
                <a
                  href="mailto:ldysart@bizstarts.com?subject=Inquiry&body=Hello%20there"
                  className="hover:text-background transition-colors"
                  data-testid="link-contact-email"
                >
                  Contact
                </a>
                <div className="mt-1 flex items-center gap-2 text-xs text-background/60">
                  <span data-testid="text-contact-email">
                    ldysart@bizstarts.com
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText("ldysart@bizstarts.com");
                    }}
                    className="underline hover:text-background transition-colors"
                    data-testid="button-copy-contact-email"
                  >
                    Copy
                  </button>
                </div>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-background/70">
              <li>
                <a href="#" className="hover:text-background transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-background transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-background transition-colors">
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-background/20 pt-8 text-center text-sm text-background/50">
          <p>
            &copy; {new Date().getFullYear()} BizBarter. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/logo/bb3.png"
              alt="BizBarter Logo"
              className="w-14 h-14 object-contain"
            />
            <span className="text-xl font-semibold text-foreground">
              BizBarter
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#how-it-works"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              How It Works
            </a>
            <Link
              href="/app/community"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-community"
            >
              Community
            </Link>
            <a
              href="#why-barter"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/auth">
              <Button variant="ghost" size="sm" data-testid="button-login">
                Log In
              </Button>
            </Link>
            <Link href="/auth">
              <Button size="sm" data-testid="button-signup">
                Sign Up
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main>
        <HeroSection />
        <BrowseCategoriesSection />
        <HowItWorksSection />
        <WhyChooseBizBarterSection />
        <WhoItsForSection />
        <WhyBarterSection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
