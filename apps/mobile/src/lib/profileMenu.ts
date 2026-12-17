import {
  HeartIcon,
  InfoIcon,
  Link2Icon,
  SettingsIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react-native";

import { AppRoute } from "@/lib/screens";

type MenuItem = {
  label: string;
  icon: LucideIcon;
  href: AppRoute;
  disabled: boolean;
};

export const MENU: MenuItem[] = [
  // {
  //   label: "Manage Lists",
  //   icon: ListIcon,
  //   href: "/(profile)/lists",
  //   disabled: true,
  // },
  {
    label: "Manage WishList",
    icon: HeartIcon,
    href: "/wishlist",
    disabled: true,
  },
  {
    label: "Switch Account",
    icon: UsersIcon,
    href: "/switch-account",
    disabled: false,
  },
  {
    label: "Manage Accounts",
    icon: Link2Icon,
    href: "/accounts",
    disabled: true,
  },
  // {
  //   label: "Stats",
  //   icon: BarChart3Icon,
  //   href: "/(profile)/stats",
  //   disabled: true,
  // },
  {
    label: "Settings",
    icon: SettingsIcon,
    href: "/settings",
    disabled: true,
  },
  {
    label: "About",
    icon: InfoIcon,
    href: "/about",
    disabled: true,
  },
];
