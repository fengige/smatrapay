import { canUseChat } from "@/lib/chat";
import {
  ArrowLeftRight,
  BadgeDollarSign,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  ClipboardList,
  HardHat,
  Power,
  Wrench,
  Cog,
  Cpu,
  CreditCard,
  Gauge,
  Grid2x2,
  Home,
  KeyRound,
  MapPin,
  Receipt,
  Settings,
  ShoppingCart,
  Store,
  UserCircle,
  Users,
  type LucideIcon,
  Bot,
  FileText,
  Headset,
  MessageSquareHeart,
  ShieldCheck,
  Landmark,
  SunMedium,
} from "lucide-react";
import { dashboardForRoles } from "./portals";

export type NavItem = {
  label: string;
  /** Omitted for sections that do not have a route yet. */
  to?: string;
  icon: LucideIcon;
};

export type NavGroup = {
  heading?: string;
  expandable?: boolean;
  items: NavItem[];
};

/** Sidebar groups per portal. Items without `to` are placeholders. */
export function navGroupsForRoles(roles: string[]): NavGroup[] {
  const groups: NavGroup[] = [
    {
      items: [
        { label: "Dashboard", to: dashboardForRoles(roles), icon: Grid2x2 },
        ...(roles.includes("admin")
          ? [
              { label: "POS", to: "/pos", icon: ShoppingCart },
              { label: "POS Shift Report", to: "/pos-shift-report", icon: Receipt },
            ]
          : []),
      ],
    },
  ];

  if (roles.includes("admin")) {
    groups.push(
      {
        heading: "TOKENS",
        items: [
          { label: "Token Management", icon: KeyRound, to: "/token-management" },
          { label: "Token Ledger", icon: Receipt, to: "/token-ledger" },
          { label: "Bank Payments", icon: Receipt, to: "/bank-payments" },
          { label: "Vending Performance", icon: BarChart3, to: "/vending-dashboard" },
          { label: "Transaction Records", icon: ArrowLeftRight, to: "/transaction-records" },
        ],
      },
      {
        heading: "MANAGEMENT",
        items: [
          { label: "Resident Management", icon: Users, to: "/residents" },
          { label: "Landlord Management", icon: Building2, to: "/landlords" },
          { label: "Property Management", icon: Home, to: "/properties" },
          { label: "Vendor Management", icon: Store, to: "/vendors" },
          { label: "Service Provider", icon: Briefcase, to: "/service-providers" },
          { label: "Jobs Management", icon: Wrench, to: "/jobs" },
          { label: "Pay-as-you-go Management", icon: SunMedium, to: "/pay-as-you-go" },
          { label: "Resident Feedback & Enquiries", icon: MessageSquareHeart, to: "/resident-inbox" },
          { label: "Smart Meter Enquiries", icon: MessageSquareHeart, to: "/property-enquiries" },
          { label: "User Management", to: "/users", icon: UserCircle },
        ],
      },
      {
        heading: "UNITS",
        items: [
          { label: "Meter Dashboard", icon: BarChart3, to: "/meter-dashboard" },
          { label: "Meter Management", icon: Gauge, to: "/meters" },
          { label: "Meter Suppliers", icon: Gauge, to: "/meter-suppliers" },
          { label: "Vending Software", icon: Cpu, to: "/vending-software" },
          { label: "Price Management", icon: BadgeDollarSign, to: "/price-management" },
          { label: "Zone Management", icon: MapPin, to: "/zones" },
          { label: "Meter Assignments", icon: ArrowLeftRight, to: "/assignments" },
        ],
      },

      {
        heading: "REPORTS",
        items: [{ label: "Reports & Analysis", icon: BarChart3 }],
      },
      {
        heading: "SETTINGS",
        items: [
          { label: "Configurations", icon: Cog, to: "/configurations/app-settings" },
          { label: "Payment Methods", icon: CreditCard, to: "/payment-methods" },
          { label: "Payment History", icon: Receipt, to: "/payment-history" },
        ],
      }
    );
  } else if (roles.includes("vendor")) {
    groups[0]!.items.push(
      { label: "POS", to: "/vendor/pos", icon: ShoppingCart },
      { label: "POS Shift Report", to: "/vendor/pos-shift-report", icon: Receipt },
    );
    groups.push(
      {
        heading: "TOKENS",
        items: [
          { label: "Token Management", icon: KeyRound, to: "/vendor/token-management" },
          { label: "Token Ledger", icon: Receipt, to: "/vendor/token-ledger" },
          { label: "Vendor Transactions", icon: ArrowLeftRight, to: "/vendor/transactions" },
          { label: "Bank Payments", icon: Receipt, to: "/vendor/bank-payments" },
        ],
      },
      {
        heading: "MANAGEMENT",
        items: [
          { label: "Resident Management", icon: Users, to: "/vendor/residents" },
          { label: "Tenant Application AI", icon: Bot, to: "/vendor/residents/apply" },
          { label: "Landlord Management", icon: Building2, to: "/vendor/landlords" },
          { label: "Property Management", icon: Home, to: "/vendor/properties" },
          { label: "Service Provider", icon: Briefcase, to: "/vendor/service-providers" },
        ],
      },
      {
        heading: "UNITS",
        items: [
          { label: "Meter Management", icon: Gauge, to: "/vendor/meters" },
          { label: "Price Management", icon: BadgeDollarSign, to: "/vendor/price-management" },
          { label: "Zone Management", icon: MapPin, to: "/vendor/zones" },
          { label: "Meter Assignments", icon: ArrowLeftRight, to: "/vendor/assignments" },
        ],
      },
      {
        heading: "PREPAID METER OPERATIONS",
        items: [
          { label: "Meter Activation", icon: Power, to: "/vendor/activation" },
          { label: "Token & Payments", icon: CreditCard, to: "/vendor/tokens" },
          { label: "Meter Readings", icon: ClipboardList, to: "/vendor/readings" },
          { label: "Maintenance / Service", icon: Wrench, to: "/vendor/service-requests" },
          { label: "Jobs", icon: ClipboardList, to: "/vendor/jobs" },
          { label: "Installation Teams", icon: HardHat, to: "/vendor/teams" },
        ],
      },
      {
        heading: "INSIGHTS",
        items: [{ label: "Reports", icon: BarChart3, to: "/vendor/reports" }],
      },
      {
        heading: "FINANCIAL SERVICES",
        items: [
          { label: "Insurance", icon: ShieldCheck, to: "/vendor/insurance" },
          { label: "Loans", icon: BadgeDollarSign, to: "/vendor/loans" },
          { label: "Sacco", icon: Landmark, to: "/vendor/sacco" },
          { label: "Pay-as-you-go", icon: SunMedium, to: "/vendor/pay-as-you-go" },
        ],
      },
      {
        heading: "ACCOUNT",
        items: [{ label: "My Profile", icon: UserCircle, to: "/vendor/profile" }],
      },
    );
  } else if (roles.includes("landlord")) {
    groups.push(
      { heading: "Payments", expandable: true, items: [
        { label: "Recent Tokens", icon: KeyRound, to: "/landlord/recent-tokens" },
        { label: "Vending Records", icon: ArrowLeftRight, to: "/landlord/vending-records" },
        { label: "Bank Payments", icon: Landmark, to: "/landlord/bank-payments" },
      ] },
      { heading: "Properties", expandable: true, items: [{ label: "My Properties", icon: Home, to: "/landlord/properties" }, { label: "Price Management", icon: BadgeDollarSign, to: "/landlord/price-management" }] },
      { heading: "Reports & Analysis", expandable: true, items: [
        { label: "Revenue Report", icon: Receipt, to: "/landlord/revenue-report" },
        { label: "Consumption Report", icon: Gauge, to: "/landlord/consumption-report" },
        { label: "All Properties Summary Report", icon: BarChart3, to: "/landlord/properties-summary" },
      ] },
    );
  } else if (roles.includes("service_provider")) {
    groups.push({
      heading: "WORK",
      items: [{ label: "My Jobs", icon: Wrench, to: "/service-provider/jobs" }],
    });
  } else if (roles.includes("resident")) {
    groups.push(
      {
        heading: "MY PROPERTY",
        items: [
          { label: "My Homes & Meters", icon: Home, to: "/resident/meters" },
          { label: "My Documents", icon: FileText, to: "/resident/documents" },
        ],
      },
      {
        heading: "UTILITIES & PAYMENTS",
        items: [
          { label: "Buy Tokens", icon: KeyRound, to: "/resident/buy-tokens" },
          { label: "Pay Rent & Bills", icon: CreditCard, to: "/resident/bills" },
          { label: "My Transactions", icon: ArrowLeftRight, to: "/resident/transactions" },
          { label: "My Statements", icon: Receipt, to: "/resident/statements" },
        ],
      },
      { heading: "SERVICES", items: [{ label: "Service Requests", icon: Wrench, to: "/resident/jobs" }] },
      {
        heading: "FINANCIAL SERVICES",
        items: [
          { label: "Insurance", icon: ShieldCheck, to: "/resident/insurance" },
          { label: "Loans", icon: BadgeDollarSign, to: "/resident/loans" },
          { label: "Sacco", icon: Landmark, to: "/resident/sacco" },
          { label: "Pay-as-you-go", icon: SunMedium, to: "/resident/pay-as-you-go" },
        ],
      },
      {
        heading: "SUPPORT",
        items: [
          { label: "Resident Support", icon: Headset, to: "/resident/support" },
          { label: "Surveys & Feedback", icon: MessageSquareHeart, to: "/resident/feedback" },
        ],
      },
      { heading: "ACCOUNT", items: [{ label: "My Profile", icon: UserCircle, to: "/resident/profile" }] },
    );
  } else {
    groups.push({
      heading: "Account",
      items: [{ label: "Account Settings", icon: Settings }],
    });
  }

  const communicationItems: NavItem[] = [];
  if (canUseChat(roles)) {
    communicationItems.push({ label: "Instant Chat", to: "/chat", icon: MessageSquareHeart });
    if (roles.includes("admin")) {
      communicationItems.push({ label: "Chat Administration", to: "/admin/chat", icon: ShieldCheck });
    }
  }
  if (roles.includes("admin")) {
    communicationItems.push({ label: "Notifications", icon: Bell, to: "/notifications" });
  }
  if (roles.includes("landlord")) {
    communicationItems.push({ label: "Notifications", icon: Bell, to: "/landlord/notifications" });
  }
  if (roles.includes("vendor")) {
    communicationItems.push({ label: "Notifications", icon: Bell, to: "/vendor/notifications" });
  }
  if (roles.includes("resident")) {
    communicationItems.push({ label: "My Notifications", icon: Bell, to: "/resident/notifications" });
  }
  if (communicationItems.length) {
    groups.push({ heading: "COMMUNICATIONS", expandable: true, items: communicationItems });
  }
  return groups;
}

/** Flat list, kept for compatibility. */
export function navForRoles(roles: string[]): NavItem[] {
  return navGroupsForRoles(roles).flatMap((g) => g.items);
}
