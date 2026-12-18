import { Link } from "wouter";
import { ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImg from "./hero-section.png";
import categoryGoodsImg from "./category-goods.png";
import categoryServicesImg from "./category-services.png";
import categorySpaceImg from "./category-space.png";
import categoryLearningImg from "./category-learning.png";
import chooseConnectImg from "./choose-connect.png";
import chooseTrustImg from "./choose-trust.avif";
import chooseEasyImg from "./choose-easy.avif";

const categories = [
  {
    title: "Goods",
    description:
      "Trade locally made products, food, or surplus inventory — from handcrafted goods to extra supplies.",
    image: categoryGoodsImg,
  },
  {
    title: "Services",
    description:
      "Business, creative, and professional services that help your venture grow.",
    image: categoryServicesImg,
  },
  {
    title: "Space & Rentals",
    description:
      "Barter for access to event spaces, kitchens, retail pop-ups, or tools you need temporarily.",
    image: categorySpaceImg,
  },
  {
    title: "Learning & Growth",
    description:
      "Share or join classes, workshops, and mentorship opportunities to build skills and connections.",
    image: categoryLearningImg,
  },
];

const reasons = [
  {
    title: "Connect & Grow",
    description:
      "Join a vibrant community of local artisans, makers, and entrepreneurs to grow your network and business.",
    image: chooseConnectImg,
  },
  {
    title: "Trust & Community",
    description:
      "Exchange with confidence in our verified network of local businesses and creators.",
    image: chooseTrustImg,
  },
  {
    title: "Easy Exchange",
    description:
      "Simple and efficient bartering designed for artisans and small businesses to thrive.",
    image: chooseEasyImg,
  },
];

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[90rem] items-center justify-between px-6 sm:px-10">
        <Link href="/" className="flex items-center">
          <img src="/logo/bb3.png" alt="BizBarter" className="h-12 w-12 object-contain" />
        </Link>

        <nav className="hidden items-center gap-10 text-base font-medium text-slate-600 md:flex">
          <a href="#categories" className="transition-colors hover:text-[#2563eb]">
            Products
          </a>
          <a href="#why-bizbarter" className="transition-colors hover:text-[#2563eb]">
            How It Works
          </a>
          <a href="#why-bizbarter" className="transition-colors hover:text-[#2563eb]">
            Exchange
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/auth" className="hidden text-sm font-medium text-slate-700 sm:block">
            Login
          </Link>
          <Link href="/auth">
            <Button className="h-11 rounded-md bg-[#2563eb] px-6 text-base font-semibold hover:bg-[#1d4ed8]">
              Get Started
            </Button>
          </Link>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}

function HeroSection() {
  return (
    <section className="bg-[#f8fafc]">
      <div className="mx-auto grid min-h-[680px] max-w-[90rem] items-center gap-16 px-6 py-20 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
        <div className="max-w-xl">
          <h1 className="text-[3.25rem] font-bold leading-[1.08] tracking-[-0.035em] text-[#1f2937] sm:text-[3.75rem] lg:text-[4.25rem]">
            Turn What You Have
            <br />
            Into <span className="text-[#2563eb]">What You Need</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
            Leverage your excess inventory, skills, or time. BizBarter makes it
            easy to exchange value with a trusted network of local creators and
            business owners.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/auth">
              <Button className="h-12 rounded-md bg-[#2563eb] px-8 text-base font-semibold hover:bg-[#1d4ed8]">
                Get Started
              </Button>
            </Link>
            <a href="#categories">
              <Button
                variant="outline"
                className="h-12 rounded-md border-[#2563eb] px-8 text-base font-semibold text-[#2563eb] hover:bg-blue-50"
              >
                Learn More
              </Button>
            </a>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-xl bg-slate-200 shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
            <img
              src={heroImg}
              alt="Local community storefront"
              className="h-[450px] w-full object-cover sm:h-[510px]"
            />
          </div>
          <div className="absolute bottom-5 left-5 rounded-md bg-slate-950/80 px-5 py-4 text-white backdrop-blur">
            <span className="mb-1 block w-fit rounded bg-[#2563eb] px-2 py-0.5 text-[10px] font-semibold">
              Local Community
            </span>
            <p className="text-base font-medium">Discover handcrafted products from local artisans</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CategoriesSection() {
  return (
    <section id="categories" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-[90rem] px-6 sm:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl font-bold tracking-[-0.025em] text-[#1f2937] sm:text-5xl">
            Browse Categories to Barter
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
            BizBarter is where local creativity meets practical value. From
            crafted goods to spare time and services, explore categories to turn
            your resources into real opportunities.
          </p>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <article
              key={category.title}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_5px_18px_rgba(15,23,42,0.08)]"
            >
              <img
                src={category.image}
                alt={category.title}
                className="h-44 w-full object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-semibold text-[#1f2937]">{category.title}</h3>
                <p className="mt-3 min-h-[96px] text-base leading-7 text-slate-600">
                  {category.description}
                </p>
                <Link
                  href="/app/community"
                  className="mt-5 inline-flex items-center gap-1 text-base font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
                >
                  Explore {category.title}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyBizBarterSection() {
  return (
    <section id="why-bizbarter" className="bg-[#f8fafc] py-20 sm:py-24">
      <div className="mx-auto max-w-[90rem] px-6 sm:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl font-bold tracking-[-0.025em] text-[#1f2937] sm:text-5xl">
            Why Choose BizBarter?
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
            Our platform is designed to help local businesses and artisans
            connect, collaborate, and exchange value in meaningful ways.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {reasons.map((reason) => (
            <article
              key={reason.title}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_5px_18px_rgba(15,23,42,0.08)]"
            >
              <img
                src={reason.image}
                alt={reason.title}
                className="h-52 w-full object-cover"
              />
              <div className="p-7 text-center">
                <h3 className="text-xl font-semibold text-[#1f2937]">{reason.title}</h3>
                <p className="mt-4 text-base leading-7 text-slate-600">{reason.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="bg-[#2563eb] py-16 text-center text-white">
      <div className="mx-auto max-w-3xl px-5">
        <h2 className="text-4xl font-bold tracking-[-0.02em]">
          Ready to Start Bartering?
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-blue-100">
          Join our BizBarter community of local creators and start exchanging
          unique products and services today.
        </p>
        <Link href="/auth">
          <Button className="mt-8 h-12 rounded-md bg-white px-8 text-base font-semibold text-[#2563eb] hover:bg-blue-50">
            Join the Community
          </Button>
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-white">
      <div className="mx-auto max-w-[90rem] px-6 py-14 sm:px-10">
        <div className="grid gap-10 border-b border-slate-200 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <img src="/logo/bb3.png" alt="BizBarter" className="h-12 w-12 object-contain" />
            <p className="mt-5 max-w-xs text-base leading-7 text-slate-600">
              A marketplace for local artisans and entrepreneurs to exchange
              value, services, and products.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1f2937]">Explore</h3>
            <div className="mt-5 space-y-3 text-base text-slate-600">
              <a href="#categories" className="block hover:text-[#2563eb]">Products</a>
              <a href="#categories" className="block hover:text-[#2563eb]">Categories</a>
              <Link href="/app/community" className="block hover:text-[#2563eb]">Community</Link>
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1f2937]">Community</h3>
            <div className="mt-5 space-y-3 text-base text-slate-600">
              <Link href="/auth" className="block hover:text-[#2563eb]">Join Us</Link>
              <Link href="/auth" className="block hover:text-[#2563eb]">Login</Link>
              <Link href="/app/community" className="block hover:text-[#2563eb]">Browse Offers</Link>
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1f2937]">Support</h3>
            <div className="mt-5 space-y-3 text-base text-slate-600">
              <a href="mailto:ldysart@bizstarts.com" className="block hover:text-[#2563eb]">
                Contact Us
              </a>
              <a href="#" className="block hover:text-[#2563eb]">Privacy Policy</a>
              <a href="#" className="block hover:text-[#2563eb]">Terms of Service</a>
            </div>
          </div>
        </div>
        <p className="pt-6 text-xs text-slate-500">
          © {new Date().getFullYear()} BizBarter. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function LandingPageNew() {
  return (
    <div className="min-h-screen bg-white font-['Nunito']">
      <Header />
      <main>
        <HeroSection />
        <CategoriesSection />
        <WhyBizBarterSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
