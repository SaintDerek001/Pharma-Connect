import React from "react";
import { Link, useLocation } from "wouter";
import { Home, Pill, Box, FileText, ShoppingCart, BarChart3, Bell, AlertTriangle, BookOpen, Users, Tags, MessageSquare, Stethoscope } from "lucide-react";
import { useGetUnreadCount, getGetUnreadCountQueryKey } from "@workspace/api-client-react";

export function Sidebar() {
  const [location] = useLocation();

  const { data: unreadData } = useGetUnreadCount(
    { userId: 1 },
    { query: { queryKey: getGetUnreadCountQueryKey({ userId: 1 }), refetchInterval: 5000 } }
  );

  const unreadCount = unreadData?.count || 0;

  const links = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/chat", label: "Chat", icon: MessageSquare, badge: unreadCount },
    { href: "/medicines", label: "Medicines", icon: Pill },
    { href: "/inventory", label: "Inventory", icon: Box },
    { href: "/prescriptions", label: "Prescriptions", icon: FileText },
    { href: "/orders", label: "Orders", icon: ShoppingCart },
    { href: "/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/reminders", label: "Reminders", icon: Bell },
    { href: "/interactions", label: "Interactions", icon: AlertTriangle },
    { href: "/symptom-checker", label: "Symptom Checker", icon: Stethoscope },
    { href: "/blog", label: "Blog", icon: BookOpen },
    { href: "/users", label: "Users", icon: Users },
    { href: "/categories", label: "Categories", icon: Tags },
  ];

  return (
    <div className="w-64 border-r bg-card min-h-screen flex flex-col">
      <div className="p-4 border-b h-16 flex items-center">
        <h1 className="text-xl font-bold text-primary flex items-center gap-2">
          <Pill className="h-6 w-6" />
          PharmaConnect
        </h1>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center justify-between px-3 py-2 rounded-md transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                {link.label}
              </div>
              {link.badge && link.badge > 0 ? (
                <span className="bg-destructive text-destructive-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                  {link.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
