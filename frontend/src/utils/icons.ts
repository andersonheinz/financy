import {
  LucideIcon,
  Utensils,
  Ticket,
  PiggyBank,
  ShoppingCart,
  BriefcaseBusiness,
  HeartPulse,
  CarFront,
  ToolCase,
  PawPrint,
  House,
  Gift,
  Dumbbell,
  BookOpen,
  BaggageClaim,
  Mailbox,
  ReceiptText,
  CircleQuestionMark,
  Tag,
} from "lucide-react";

type CategoryIcon = {
  name: string;
  icon: LucideIcon;
};

export const availableIcons: CategoryIcon[] = [
  {
    name: "briefcase-business",
    icon: BriefcaseBusiness,
  },
  {
    name: "car-front",
    icon: CarFront,
  },
  {
    name: "heart-pulse",
    icon: HeartPulse,
  },
  {
    name: "piggy-bank",
    icon: PiggyBank,
  },
  {
    name: "shopping-cart",
    icon: ShoppingCart,
  },
  {
    name: "ticket",
    icon: Ticket,
  },
  {
    name: "tool-case",
    icon: ToolCase,
  },
  {
    name: "utensils",
    icon: Utensils,
  },
  {
    name: "paw-print",
    icon: PawPrint,
  },
  {
    name: "house",
    icon: House,
  },
  {
    name: "gift",
    icon: Gift,
  },
  {
    name: "dumbbell",
    icon: Dumbbell,
  },
  {
    name: "book-open",
    icon: BookOpen,
  },
  {
    name: "baggage-claim",
    icon: BaggageClaim,
  },
  {
    name: "mailbox",
    icon: Mailbox,
  },
  {
    name: "receipt-text",
    icon: ReceiptText,
  },
  {
    name: "undefined",
    icon: CircleQuestionMark,
  },
];

export function getIconByName(name?: string) {
  const found = availableIcons.find((icon) => icon.name === name);

  if (!found) {
    return Tag; // fallback seguro
  }

  return found.icon;
}
