"use client";

import Link from "next/link";
import { ArrowRight, Users, Calendar, MessageCircle, Shield, Globe } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/Button";

export function Hero() {
  const { branding } = useTheme();
  const backgroundUrl = branding.homepage_background_url || "/images/gautami-campus.png";

  return (
    <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden bg-brand-primary">
      <div className="absolute inset-0 flex items-center justify-center">
        <img
          src={backgroundUrl}
          alt=""
          aria-hidden
          className="h-full w-full object-contain object-center"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-brand-primary/80 via-brand-primary/55 to-brand-secondary/70" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center text-white pt-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm mb-8 animate-fade-in">
          <Globe className="w-4 h-4" />
          Multi-tenant Educational Network
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
          {branding.app_name}
        </h1>

        <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up animation-delay-100">
          {branding.institution_details}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up animation-delay-200">
          <Link href="/register">
            <Button size="lg" variant="light" className="w-full sm:w-auto">
              Join Community <ArrowRight className="w-5 h-5 ml-2 inline" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline-light" className="w-full sm:w-auto">
              Explore Network
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Features() {
  const features = [
    { icon: Users, title: "Professional Profiles", desc: "Showcase your skills, achievements, and career journey." },
    { icon: MessageCircle, title: "Community Feed", desc: "Share updates, photos, and connect with your institution." },
    { icon: Calendar, title: "Events & RSVP", desc: "Discover alumni meets, hackathons, webinars, and more." },
    { icon: Shield, title: "Secure & Private", desc: "Tenant-isolated data with role-based access control." },
  ];

  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything you need to stay connected</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            A professional platform designed for educational institutions, alumni networks, and campus communities.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6 text-brand-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{title}</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SuccessStories() {
  const stories = [
    { name: "Rahul Verma", role: "Alumni · Class of 2015", quote: "Gautami Connect helped me reconnect with classmates and land my dream role through the alumni network.", company: "Tech Corp" },
    { name: "Priya Sharma", role: "Faculty · Computer Science", quote: "Organizing faculty events and engaging with students has never been easier.", company: "Gautami Talent School" },
    { name: "Ananya Reddy", role: "Student · Class of 2026", quote: "The community feed and event discovery keep me connected to everything happening on campus.", company: "Final Year CS" },
  ];

  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16">Alumni Success Stories</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {stories.map((story) => (
            <div key={story.name} className="p-8 rounded-2xl bg-gradient-to-br from-brand-primary/5 to-brand-secondary/5 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-700 dark:text-slate-300 italic mb-6">&ldquo;{story.quote}&rdquo;</p>
              <div>
                <p className="font-semibold">{story.name}</p>
                <p className="text-sm text-slate-500">{story.role}</p>
                <p className="text-sm text-brand-primary mt-1">{story.company}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EventShowcase() {
  const events = [
    {
      title: "Annual Alumni Meet 2025",
      date: "Jul 2025",
      type: "Alumni Meet",
      location: "Main Campus",
      image: "/images/events/alumni-meet.jpg",
    },
    {
      title: "Tech Hackathon 2025",
      date: "Jun 2025",
      type: "Hackathon",
      location: "Innovation Lab",
      image: "/images/events/hackathon.jpg",
    },
    {
      title: "Faculty Development Webinar",
      date: "Aug 2025",
      type: "Webinar",
      location: "Online",
      image: "/images/events/webinar.jpg",
    },
  ];

  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4">Upcoming Events</h2>
        <p className="text-center text-slate-600 dark:text-slate-400 mb-12">Stay engaged with campus and alumni activities</p>
        <div className="grid md:grid-cols-3 gap-6">
          {events.map((event) => (
            <div key={event.title} className="group overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all duration-300">
              <div className="relative h-40 overflow-hidden">
                <img
                  src={event.image}
                  alt=""
                  aria-hidden
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-white/20 backdrop-blur text-white text-xs font-medium">
                  {event.type}
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-semibold text-lg mb-2 group-hover:text-brand-primary transition-colors">{event.title}</h3>
                <p className="text-sm text-slate-500">{event.date} · {event.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { branding } = useTheme();
  return (
    <footer className="py-12 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} {branding.app_name}. All rights reserved.</p>
        <p className="mt-2">Powered by multi-tenant educational networking platform</p>
      </div>
    </footer>
  );
}
