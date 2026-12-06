import type { ComponentProps } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Activity01Icon,
  AlertCircleIcon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  Award01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  Cancel01Icon,
  ChartDecreaseIcon,
  ChartIncreaseIcon,
  CheckmarkCircle02Icon,
  CheckmarkSquare02Icon,
  Clock01Icon,
  CreditCardIcon,
  CustomerSupportIcon,
  DashboardSquare01Icon,
  File02Icon,
  Folder01Icon,
  InboxIcon,
  LibraryIcon,
  Logout03Icon,
  Menu01Icon,
  MinusSignIcon,
  Moon02Icon,
  Mortarboard01Icon,
  Notification03Icon,
  PackageIcon,
  PieChartIcon,
  PlusSignIcon,
  School01Icon,
  Settings01Icon,
  Shield01Icon,
  StarIcon,
  Sun03Icon,
  TaskDone01Icon,
  UserAdd01Icon,
  UserGroupIcon,
  UserIcon,
  ZapIcon,
} from "@hugeicons/core-free-icons";

// App shell icons (Hugeicons, free set). Named like the Lucide icons they replaced, so callers keep their markup.
type Props = Omit<ComponentProps<typeof HugeiconsIcon>, "icon">;
const make = (icon: IconSvgElement) => {
  const Icon = (props: Props) => <HugeiconsIcon icon={icon} strokeWidth={1.5} {...props} />;
  return Icon;
};
export type AppIcon = ReturnType<typeof make>;

export const Activity = make(Activity01Icon);
export const AlertCircle = make(AlertCircleIcon);
export const ArrowRight = make(ArrowRight02Icon);
export const Award = make(Award01Icon);
export const Bell = make(Notification03Icon);
export const BookOpenCheck = make(BookOpen01Icon);
export const CalendarCheck = make(Calendar03Icon);
export const ChartPie = make(PieChartIcon);
export const CheckSquare = make(CheckmarkSquare02Icon);
export const ChevronRight = make(ArrowRight01Icon);
export const CircleCheck = make(CheckmarkCircle02Icon);
export const ClipboardCheck = make(TaskDone01Icon);
export const Clock = make(Clock01Icon);
export const CreditCard = make(CreditCardIcon);
export const FileText = make(File02Icon);
export const Folder = make(Folder01Icon);
export const GraduationCap = make(Mortarboard01Icon);
export const Inbox = make(InboxIcon);
export const LayoutGrid = make(DashboardSquare01Icon);
export const Library = make(LibraryIcon);
export const LifeBuoy = make(CustomerSupportIcon);
export const LogOut = make(Logout03Icon);
export const Menu = make(Menu01Icon);
export const Minus = make(MinusSignIcon);
export const Moon = make(Moon02Icon);
export const BadgePoundSterling = make(PackageIcon);
export const Plus = make(PlusSignIcon);
export const School = make(School01Icon);
export const Settings = make(Settings01Icon);
export const Shield = make(Shield01Icon);
export const Star = make(StarIcon);
export const Sun = make(Sun03Icon);
export const TrendingDown = make(ChartDecreaseIcon);
export const TrendingUp = make(ChartIncreaseIcon);
export const Trophy = make(Award01Icon);
export const UserPlus = make(UserAdd01Icon);
export const UserRound = make(UserIcon);
export const UsersRound = make(UserGroupIcon);
export const X = make(Cancel01Icon);
export const Zap = make(ZapIcon);
