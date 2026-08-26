"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  FileText,
  ShieldCheck,
  User,
  UserPlus,
  Zap,
  CheckCircle,
  Clock,
  Headphones,
  BookOpen,
  Award,
  Globe,
  Smartphone,
  Users,
  Building,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Star,
  ThumbsUp,
  ExternalLink,
} from "lucide-react";

export default function Home() {
  const [accountOpen, setAccountOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
          {/* Logo */}
          <Link href="/" className="text-xl font-bold">
            <span className="text-green-600">Gov</span>
            <span className="text-gray-800">Portal</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
            <Link
              href="/services"
              className="transition hover:text-green-600"
            >
              Services
            </Link>

            <Link
              href="/track"
              className="transition hover:text-green-600"
            >
              Track Application
            </Link>

            <Link
              href="/help"
              className="transition hover:text-green-600"
            >
              Help
            </Link>
          </nav>

          {/* Account */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
            >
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
            href="/services"
            className="rounded-lg border border-gray-200 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            View Services
          </Link>
        </div>

        {/* Features */}
        <div className="mt-14 grid w-full grid-cols-1 gap-6 border-t border-gray-100 pt-8 sm:grid-cols-3">
          <div>
            <p className="text-lg font-semibold text-gray-900">Easy</p>
            <p className="mt-1 text-sm text-gray-500">
              Simple applications
            </p>
          </div>

          <div>
            <p className="text-lg font-semibold text-gray-900">Secure</p>
            <p className="mt-1 text-sm text-gray-500">
              Protected accounts
            </p>
          </div>

          <div>
            <p className="text-lg font-semibold text-gray-900">Fast</p>
            <p className="mt-1 text-sm text-gray-500">
              Track applications
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-gray-100 bg-gray-50">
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

      {/* Popular Services */}
      <section className="border-t border-gray-100 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              Popular Services
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Most requested government services
            </h2>

            <p className="mt-4 text-gray-500">
              Access the most commonly used services quickly and efficiently.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: FileText, title: "Passport Renewal", desc: "Renew your passport online in minutes" },
              { icon: ShieldCheck, title: "Tax Filing", desc: "File your taxes securely and easily" },
              { icon: Building, title: "Business License", desc: "Apply for or renew your business license" },
              { icon: Users, title: "Voter Registration", desc: "Register to vote or update your details" },
              { icon: BookOpen, title: "Education Grants", desc: "Apply for educational funding and support" },
              { icon: Globe, title: "Immigration Services", desc: "Visa, residency, and citizenship applications" },
            ].map((service, index) => (
              <Link
                key={index}
                href={`/services/${service.title.toLowerCase().replace(/\s+/g, "-")}`}
                className="group rounded-xl border border-gray-100 bg-white p-6 transition hover:border-green-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-green-600 group-hover:bg-green-100">
                    <service.icon size={22} />
                  </div>
                  <ArrowRight size={18} className="text-gray-300 transition group-hover:text-green-600" />
                </div>
                <h3 className="mt-4 font-semibold text-gray-900">{service.title}</h3>
                <p className="mt-1 text-sm text-gray-500">{service.desc}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-medium text-green-600 transition hover:text-green-700"
            >
              View all services
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-t border-gray-100 bg-green-50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-16 text-center md:grid-cols-4">
          <div>
            <p className="text-3xl font-bold text-green-600">120K+</p>
            <p className="mt-1 text-sm text-gray-500">
              Applications processed
            </p>
          </div>

          <div>
            <p className="text-3xl font-bold text-green-600">40+</p>
            <p className="mt-1 text-sm text-gray-500">
              Services available
            </p>
          </div>

          <div>
            <p className="text-3xl font-bold text-green-600">98%</p>
            <p className="mt-1 text-sm text-gray-500">
              Satisfaction rate
            </p>
          </div>

          <div>
            <p className="text-3xl font-bold text-green-600">24/7</p>
            <p className="mt-1 text-sm text-gray-500">
              Online access
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-gray-100 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              Testimonials
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              What people are saying
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { name: "Sarah Johnson", role: "Small Business Owner", content: "The business license renewal process used to take weeks. Now I can do it in under 30 minutes." },
              { name: "Michael Chen", role: "Recent Graduate", content: "I applied for my passport and received it in less than a week. Incredibly efficient service." },
              { name: "Priya Patel", role: "Parent", content: "The education grant application was straightforward. My daughter received funding for her studies." },
            ].map((testimonial, index) => (
              <div key={index} className="rounded-xl border border-gray-100 bg-gray-50 p-6">
                <div className="flex items-center gap-1 text-green-600">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>
                <p className="mt-3 text-gray-600">{testimonial.content}</p>
                <div className="mt-4 border-t border-gray-200 pt-4">
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="border-t border-gray-100 bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              Features
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Why choose GovPortal
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
            {[
              { icon: ShieldCheck, title: "Secure & Private", desc: "Your data is protected with enterprise-grade encryption and security protocols." },
              { icon: Clock, title: "24/7 Availability", desc: "Access government services anytime, anywhere, from any device." },
              { icon: Smartphone, title: "Mobile Friendly", desc: "Our platform works seamlessly on desktop, tablet, and mobile devices." },
              { icon: Headphones, title: "Dedicated Support", desc: "Our support team is available to help you with any questions or issues." },
              { icon: Award, title: "Trusted Service", desc: "We're a certified government service provider with years of experience." },
              { icon: ThumbsUp, title: "User-Friendly", desc: "Our intuitive interface makes it easy for anyone to use government services." },
            ].map((feature, index) => (
              <div key={index} className="flex gap-4 rounded-xl bg-white p-6 border border-gray-100">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600">
                  <feature.icon size={22} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                  <p className="mt-1 text-sm text-gray-500">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-gray-100 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-600">
              FAQ
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-14 space-y-4">
            {[
              { q: "How do I create an account?", a: "Click the 'Get Started' or 'Register' button and follow the simple registration process. You'll need to provide some basic information and create a secure password." },
              { q: "Is my personal information secure?", a: "Yes, we use industry-standard encryption and security measures to protect your data. We never share your information with third parties without your consent." },
              { q: "How long do applications take?", a: "Processing times vary by service. Most applications are processed within 5-10 business days. You can track the status of your application in real-time." },
              { q: "What services are available?", a: "We offer over 40 government services including passport renewal, tax filing, business licenses, voter registration, and more." },
            ].map((faq, index) => (
              <div key={index} className="rounded-lg border border-gray-100 bg-gray-50 p-6">
                <h3 className="font-semibold text-gray-900">{faq.q}</h3>
                <p className="mt-2 text-gray-500">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-gray-100 bg-green-600">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-6 py-16 text-center">
          <ShieldCheck size={32} className="text-white" />

          <h2 className="mt-4 text-2xl font-bold text-white md:text-3xl">
            Secure, verified, and built for you
          </h2>

          <p className="mt-3 max-w-xl text-green-50">
            Create your account and start managing your government services
            online.
          </p>

          <Link
            href="/register"
            className="mt-6 rounded-lg bg-white px-6 py-3 font-medium text-green-700 transition hover:bg-green-50"
          >
            Create Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <p className="text-xl font-bold">
                <span className="text-green-600">Gov</span>
                <span className="text-gray-800">Portal</span>
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Digital Government Services
              </p>
              <div className="mt-4 flex gap-4">
                <Mail size={18} className="text-gray-400" />
                <Phone size={18} className="text-gray-400" />
                <MapPin size={18} className="text-gray-400" />
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900">Services</h4>
              <ul className="mt-3 space-y-2 text-sm text-gray-500">
                <li><Link href="/services/passport" className="hover:text-green-600">Passport</Link></li>
                <li><Link href="/services/tax" className="hover:text-green-600">Tax</Link></li>
                <li><Link href="/services/business" className="hover:text-green-600">Business</Link></li>
                <li><Link href="/services/education" className="hover:text-green-600">Education</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900">Support</h4>
              <ul className="mt-3 space-y-2 text-sm text-gray-500">
                <li><Link href="/help" className="hover:text-green-600">Help Center</Link></li>
                <li><Link href="/contact" className="hover:text-green-600">Contact Us</Link></li>
                <li><Link href="/faq" className="hover:text-green-600">FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900">Legal</h4>
              <ul className="mt-3 space-y-2 text-sm text-gray-500">
                <li><Link href="/privacy" className="hover:text-green-600">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-green-600">Terms of Service</Link></li>
                <li><Link href="/cookies" className="hover:text-green-600">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-gray-100 pt-6 text-center text-sm text-gray-500">
            <p>
              Gov<span className="font-semibold text-green-600">Portal</span> — Digital Government Services
            </p>

            <p className="mt-2">
              © {new Date().getFullYear()} GovPortal. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}