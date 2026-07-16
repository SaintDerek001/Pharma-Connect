import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Pill,
  ShieldCheck,
  Stethoscope,
  MessageSquare,
  BarChart3,
  Bell,
  ArrowRight,
  CheckCircle2,
  LogIn,
  UserPlus,
} from "lucide-react";

const FEATURES = [
  {
    icon: Pill,
    title: "Medicine Catalog & Inventory",
    description: "Browse a complete, categorized catalog with live stock levels and expiry tracking.",
  },
  {
    icon: Stethoscope,
    title: "Symptom Checker",
    description: "Get pointed toward the right medicine category based on what you're feeling.",
  },
  {
    icon: MessageSquare,
    title: "Direct Pharmacist Chat",
    description: "Message a licensed pharmacist in real time about prescriptions and concerns.",
  },
  {
    icon: ShieldCheck,
    title: "Drug Interaction Checker",
    description: "Check for dangerous interactions before combining medications.",
  },
  {
    icon: BarChart3,
    title: "Health Trackers & Analytics",
    description: "Track blood pressure, blood sugar, and view pharmacy-wide analytics in one place.",
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    description: "Never miss a dose with personalized medication reminders.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen w-full bg-background">
      <header className="border-b">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex items-center gap-2 text-xl font-bold text-primary">
            <Pill className="h-6 w-6" />
            PharmaConnect
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="outline" data-testid="button-header-login">
                <LogIn className="h-4 w-4 mr-2" />
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button data-testid="button-header-signup">
                <UserPlus className="h-4 w-4 mr-2" />
                Sign up
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground mb-6">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Trusted pharmaceutical management, end to end
        </div>
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-6">
          Smarter pharmacy operations,<br className="hidden sm:block" /> safer patient care
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          PharmaConnect brings patients, pharmacists, and administrators onto one platform —
          prescriptions, inventory, interactions, and real-time communication, all in sync.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/signup">
            <Button size="lg" className="w-full sm:w-auto" data-testid="button-hero-signup">
              <UserPlus className="h-4 w-4 mr-2" />
              Get started free
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-hero-login">
              <LogIn className="h-4 w-4 mr-2" />
              Sign in
            </Button>
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="h-full">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-secondary/40 border-y">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Built for compliance and clarity</h2>
            <ul className="space-y-3">
              {[
                "Prescription verification workflows for pharmacists",
                "Full audit trail on orders and inventory",
                "Role-based access for patients, pharmacists, and admins",
                "Real-time analytics on sales, stock, and demand",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm sm:text-base">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <Card>
            <CardContent className="pt-6 space-y-4">
              <p className="text-sm text-muted-foreground">
                "PharmaConnect cut our prescription turnaround time in half and made it effortless to
                keep our patients informed."
              </p>
              <div className="text-sm font-semibold">— Dr. Sarah Chen, Lead Pharmacist</div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
        <p className="text-muted-foreground mb-8">
          Join thousands managing medicines, prescriptions, and patient care on PharmaConnect.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/signup">
            <Button size="lg" data-testid="button-footer-signup">
              <UserPlus className="h-4 w-4 mr-2" />
              Create an account
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" data-testid="button-footer-login">
              <LogIn className="h-4 w-4 mr-2" />
              Sign in
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Pill className="h-4 w-4" />
            PharmaConnect
          </div>
          <div>&copy; {new Date().getFullYear()} PharmaConnect. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
