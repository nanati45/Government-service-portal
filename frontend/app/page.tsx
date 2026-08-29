"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  CircleHelp,
  Clock,
  FileText,
  Globe,
  HeartHandshake,
  Info,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Quote,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  UserPlus,
  Zap,
} from "lucide-react";
import { useGetActiveGovernmentServices } from "@/services/government-service/hooks/useGovernmentServices";
import { useUserStore } from "@/services/user/store/user.store";
import {
  getApplicationsHref,
  getDashboardHref,
  scrollToHomeSection,
} from "@/lib/navigation";

export default function Home() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const [accountOpen, setAccountOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data: activeServices = [] } = useGetActiveGovernmentServices();

  const accountRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  const handleApplicationsClick = () => {
    router.push(getApplicationsHref(user));
  };

  const getServiceDetailHref = (serviceId: number) => {
    const target = `/dashboard/citizen/service/${serviceId}`;
    return user ? target : `/login?redirect=${encodeURIComponent(target)}`;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target as Node)
      ) {
        setAccountOpen(false);
      }
      if (
        moreRef.current &&
        !moreRef.current.contains(event.target as Node)
      ) {
        setMoreOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const marketingServices = [
    {
      title: "Resident ID Card",
      desc: "Apply for or renew your official Resident ID online.",
      img: "https://picsum.photos/id/1027/500/400",
    },
    {
      title: "Birth Certificate",
      desc: "Request certified copies for you or a family member.",
      img: "https://picsum.photos/id/1005/500/400",
    },
    {
      title: "Property & Land Records",
      desc: "Look up, update, or transfer property registrations.",
      img: "https://picsum.photos/id/1031/500/400",
    },
    {
      title: "Business License",
      desc: "Register a new business or renew an existing license.",
      img: "https://picsum.photos/id/1048/500/400",
    },
    {
      title: "Utility Connection",
      desc: "Set up or transfer water and electricity service.",
      img: "https://picsum.photos/id/1069/500/400",
    },
    {
      title: "Building Permits",
      desc: "Submit plans and track approval for construction work.",
      img: "https://picsum.photos/id/1084/500/400",
    },
  ];

  const featuredServices =
    activeServices.length > 0
      ? activeServices.map((service) => ({
          id: String(service.id),
          title: service.name,
          desc: service.description,
          href: `/dashboard/citizen/service/${service.id}`,
        }))
      : marketingServices.slice(0, 3).map((service) => ({
          id: service.title,
          title: service.title,
          desc: service.desc,
          href: "/dashboard/citizen/services",
        }));

  const testimonials = [
    {
      name: "Marta A.",
      role: "Resident since 2021",
      quote:
        "Renewing my Resident ID took ten minutes instead of an afternoon in line.",
      img: "https://picsum.photos/id/1011/100/100",
    },
    {
      name: "Daniel K.",
      role: "Small business owner",
      quote:
        "I registered my business and tracked the license approval from my phone.",
      img: "https://picsum.photos/id/1012/100/100",
    },
    {
      name: "Sara T.",
      role: "New resident",
      quote:
        "The status tracker actually tells you what's happening. No more guessing.",
      img: "https://picsum.photos/id/1027/100/100",
    },
  ];

  const whyChooseUs = [
    {
      icon: Lock,
      title: "Bank-Grade Security",
      desc: "Your documents and data are encrypted end to end and never shared without consent.",
    },
    {
      icon: Clock,
      title: "Save Hours, Not Minutes",
      desc: "Skip the queue entirely — most applications are submitted in under 10 minutes.",
    },
    {
      icon: Globe,
      title: "Access From Anywhere",
      desc: "Apply from your phone, tablet, or computer — no office visit required.",
    },
    {
      icon: HeartHandshake,
      title: "Built With Residents",
      desc: "Every feature is shaped by feedback from the residents who use it daily.",
    },
  ];

  const faqs = [
    {
      q: "How long does it take to get my Resident ID?",
      a: "Most Resident ID applications are reviewed within 3–5 business days. You'll get real-time status updates the entire way.",
    },
    {
      q: "Is my personal information safe on GovPortal?",
      a: "Yes. All data is encrypted in transit and at rest, and only authorized municipal staff can access your application.",
    },
    {
      q: "Can I use GovPortal on my phone?",
      a: "Absolutely. GovPortal is fully responsive and works on any modern phone, tablet, or desktop browser.",
    },
    {
      q: "What if I make a mistake on my application?",
      a: "You can edit and resubmit any application that hasn't been approved yet, directly from your dashboard.",
    },
  ];

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
          {/* Logo */}
          <Link href={getDashboardHref(user)} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white shadow-sm">
              <ShieldCheck size={22} />
            </div>
            <div className="text-xl font-bold tracking-tight">
              <span className="text-green-600">Gov</span>
              <span className="text-gray-800">Portal</span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
            <button
              type="button"
              onClick={() => scrollToHomeSection("popular-services")}
              className="transition hover:text-green-600"
            >
              Services
            </button>

            <button
              type="button"
              onClick={handleApplicationsClick}
              className="transition hover:text-green-600"
            >
              Applications
            </button>

            <button
              type="button"
              onClick={handleApplicationsClick}
              className="transition hover:text-green-600"
            >
              Track Application
            </button>

            {/* More Dropdown */}
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className="flex items-center gap-1 transition hover:text-green-600"
              >
                More
                <ChevronDown
                  size={14}
                  className={`transition-transform ${
                    moreOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {moreOpen && (
                <div className="absolute left-1/2 mt-3 w-52 -translate-x-1/2 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      scrollToHomeSection("about");
                      setMoreOpen(false);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-600"
                  >
                    <Info size={17} />
                    About Us
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      scrollToHomeSection("faq");
                      setMoreOpen(false);
                    }}
                    className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-left text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-600"
                  >
                    <CircleHelp size={17} />
                    Help & Support
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      scrollToHomeSection("contact");
                      setMoreOpen(false);
                    }}
                    className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-left text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-600"
                  >
                    <MessageSquare size={17} />
                    Contact Us
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Account */}
          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
            >
              <User size={16} />
              Account
              <ChevronDown
                size={16}
                className={`transition-transform ${
                  accountOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {accountOpen && (
              <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
                <Link
                  href="/login"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-600"
                >
                  <User size={17} />
                  Sign In
                </Link>

                <Link
                  href="/register"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-3 border-t border-gray-100 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-600"
                >
                  <UserPlus size={17} />
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-4xl flex-col items-center justify-center px-6 text-center">
        <span className="mb-5 inline-flex items-center rounded-full border border-green-200 bg-green-50 px-4 py-1.5 text-sm font-semibold text-green-700">
          Digital Government Services
        </span>

        <h1 className="text-4xl font-bold leading-tight text-gray-900 md:text-6xl">
          Government services,
          <br />
          <span className="text-green-600">made simple.</span>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-8 text-gray-500">
          Access government services, submit applications, and track your
          requests online from one secure platform.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/register"
            className="rounded-lg bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700"
          >
            Get Started
          </Link>

          <Link
            href="#popular-services"
            onClick={(event) => {
              event.preventDefault();
              scrollToHomeSection("popular-services");
            }}
            className="rounded-lg border border-gray-200 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            View Services
          </Link>
        </div>

        {/* Features */}
        <div className="mt-14 grid w-full grid-cols-1 gap-6 border-t border-gray-100 pt-8 sm:grid-cols-3">
          <div>
            <p className="text-lg font-semibold text-gray-900">Easy</p>
            <p className="mt-1 text-sm text-gray-500">Simple applications</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900">Secure</p>
            <p className="mt-1 text-sm text-gray-500">Protected accounts</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900">Fast</p>
            <p className="mt-1 text-sm text-gray-500">Track applications</p>
          </div>
        </div>
      </section>

      {/* Image Showcase */}
      <section className="border-t border-gray-100 bg-gray-50">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 py-20 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-sm">
            <img
              src="https://picsum.photos/id/1073/900/700"
              alt="Resident using GovPortal on a laptop at a city services desk"
              className="h-full w-full object-cover"
            />
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              Built For Your City
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              One portal for every resident service
            </h2>

            <p className="mt-4 text-gray-500">
              From applying for a Resident ID to tracking a permit request,
              GovPortal brings municipal services into a single secure
              dashboard — no lines, no lost paperwork, no guesswork.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-gray-600">
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                Apply and track from any device
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                Documents saved securely to your account
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                Real-time status updates on every request
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Services Scroll */}
      <section id="popular-services" className="scroll-mt-24 border-t border-gray-100">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              Popular Services
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Services residents use most
            </h2>
          </div>

          <div className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(activeServices.length > 0 ? activeServices : marketingServices).map(
              (service, index) => {
                const title = "name" in service ? service.name : service.title;
                const desc =
                  "description" in service ? service.description : service.desc;
                const href =
                  "id" in service
                    ? getServiceDetailHref(service.id)
                    : user
                      ? "/dashboard/citizen/services"
                      : "/login?redirect=%2Fdashboard%2Fcitizen%2Fservices";
                const img =
                  "img" in service
                    ? service.img
                    : `https://picsum.photos/id/${1027 + index}/500/400`;

                return (
                  <div
                    key={"id" in service ? service.id : service.title}
                    className="w-72 flex-shrink-0 snap-start overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
                  >
                    <img
                      src={img}
                      alt={title}
                      className="h-40 w-full object-cover"
                    />

                    <div className="p-5">
                      <h3 className="font-semibold text-gray-900">{title}</h3>

                      <p className="mt-2 line-clamp-3 text-sm text-gray-500">
                        {desc}
                      </p>

                      <Link
                        href={href}
                        className="mt-4 inline-block text-sm font-medium text-green-600 transition hover:text-green-700"
                      >
                        Learn more →
                      </Link>
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="about" className="scroll-mt-24 border-t border-gray-100 bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              Why GovPortal
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Everything you&apos;d want from a government platform
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseUs.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-100 bg-white p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <item.icon size={20} />
                </div>

                <h3 className="mt-4 font-semibold text-gray-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-gray-100">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              What Residents Say
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Real experiences, real time saved
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="relative rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <Quote size={22} className="text-green-200" />

                <p className="mt-4 text-sm leading-6 text-gray-600">
                  “{t.quote}”
                </p>

                <div className="mt-6 flex items-center gap-3">
                  <img
                    src={t.img}
                    alt={t.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {t.name}
                    </p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="scroll-mt-24 border-t border-gray-100 bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              How It Works
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Three steps to get things done
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Step 1 */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
                <UserPlus size={22} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-900">
                Create an account
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Register with your details to access government services in
                one place.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
                <FileText size={22} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-900">
                Submit your application
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Fill out the service form online without unnecessary paperwork.
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
                <Zap size={22} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-900">
                Track progress
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Follow your application status until your service is complete.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-t border-gray-100">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-16 text-center md:grid-cols-4">
          <div>
            <p className="text-3xl font-bold text-green-600">120K+</p>
            <p className="mt-1 text-sm text-gray-500">
              Applications processed
            </p>
          </div>

          <div>
            <p className="text-3xl font-bold text-green-600">40+</p>
            <p className="mt-1 text-sm text-gray-500">Services available</p>
          </div>

          <div>
            <p className="text-3xl font-bold text-green-600">98%</p>
            <p className="mt-1 text-sm text-gray-500">Satisfaction rate</p>
          </div>

          <div>
            <p className="text-3xl font-bold text-green-600">24/7</p>
            <p className="mt-1 text-sm text-gray-500">Online access</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-t border-gray-100 bg-gray-50">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              FAQ
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Common questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={faq.q}
                className="overflow-hidden rounded-xl border border-gray-100 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-gray-900"
                >
                  {faq.q}
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-gray-400 transition-transform ${
                      openFaq === i ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {openFaq === i && (
                  <p className="px-5 pb-4 text-sm leading-6 text-gray-500">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="scroll-mt-24 border-t border-gray-100 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
            <div className="col-span-2">
              <Link href={getDashboardHref(user)} className="text-lg font-bold">
                <span className="text-green-600">Gov</span>
                <span className="text-gray-800">Portal</span>
              </Link>

              <p className="mt-3 max-w-xs text-sm text-gray-500">
                The official digital platform for accessing municipal
                services, submitting applications, and tracking requests
                online.
              </p>

              <div className="mt-5 space-y-2 text-sm text-gray-500">
                <p className="flex items-center gap-2">
                  <MapPin size={15} className="text-green-600" />
                  City Hall, Municipal District
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={15} className="text-green-600" />
                  +251 11 000 0000
                </p>
                <p className="flex items-center gap-2">
                  <Mail size={15} className="text-green-600" />
                  support@govportal.gov
                </p>
              </div>
            </div>

            {/* Quick links */}
            <div>
              <p className="text-sm font-semibold text-gray-900">Quick Links</p>
              <ul className="mt-4 space-y-2 text-sm text-gray-500">
                <li>
                  <Link href="/dashboard/citizen/services" className="transition hover:text-green-600">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/citizen/applications" className="transition hover:text-green-600">
                    Applications
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/citizen/applications" className="transition hover:text-green-600">
                    Track Application
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition hover:text-green-600">
                    About Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Services */}
            <div>
              <p className="text-sm font-semibold text-gray-900">Services</p>
              <ul className="mt-4 space-y-2 text-sm text-gray-500">
                {featuredServices.map((service) => (
                  <li key={service.id}>
                    <Link href={service.href} className="transition hover:text-green-600">
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <p className="text-sm font-semibold text-gray-900">Support</p>
              <ul className="mt-4 space-y-2 text-sm text-gray-500">
                <li>
                  <Link href="/help" className="transition hover:text-green-600">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="transition hover:text-green-600">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="transition hover:text-green-600">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-8 text-sm text-gray-500 md:flex-row">
            <p>© {new Date().getFullYear()} GovPortal. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-green-600" />
              Official digital government service
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}