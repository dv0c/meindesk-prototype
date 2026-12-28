import {
  House,
  LayoutGrid,
  Heart,
  User,
  Search,
  ShoppingBag,
  ShoppingCart,
  Phone,
  MapPin,
  Settings,
  Bookmark,
  Mail,
  Menu,
  Star,
  Calendar,
  MessageCircle,
  Compass,
  Plus,
  ArrowRight,
  Bell,
} from "lucide-react"
import {
  MdHome,
  MdGridView,
  MdFavorite,
  MdPerson,
  MdSearch,
  MdShoppingBag,
  MdShoppingCart,
  MdPhone,
  MdLocationOn,
  MdSettings,
  MdBookmark,
  MdMail,
  MdMenu,
  MdStar,
  MdCalendarToday,
  MdChat,
  MdExplore,
  MdAdd,
  MdArrowForward,
  MdNotifications,
} from "react-icons/md"
import {
  HiOutlineHome,
  HiOutlineSquares2X2,
  HiOutlineHeart,
  HiOutlineUser,
  HiOutlineMagnifyingGlass,
  HiOutlineShoppingBag,
  HiOutlineShoppingCart,
  HiOutlinePhone,
  HiOutlineMapPin,
  HiOutlineCog6Tooth,
  HiOutlineBookmark,
  HiOutlineEnvelope,
  HiOutlineBars3,
  HiOutlineStar,
  HiOutlineCalendar,
  HiOutlineChatBubbleOvalLeft,
  HiOutlineGlobeAlt,
  HiOutlinePlus,
  HiOutlineArrowRight,
  HiOutlineBell,
} from "react-icons/hi2"
import type { Dict } from "./model"

export const iconFamilies = ["Lucide", "Material", "Heroicons"]
export const glyphs = [
  "Home",
  "Grid",
  "Heart",
  "User",
  "Search",
  "Bag",
  "Cart",
  "Phone",
  "Location",
  "Settings",
  "Bookmark",
  "Mail",
  "Menu",
  "Star",
  "Calendar",
  "Chat",
  "Explore",
  "Add",
  "Arrow",
  "Bell",
]
const icons = [
  [
    House,
    LayoutGrid,
    Heart,
    User,
    Search,
    ShoppingBag,
    ShoppingCart,
    Phone,
    MapPin,
    Settings,
    Bookmark,
    Mail,
    Menu,
    Star,
    Calendar,
    MessageCircle,
    Compass,
    Plus,
    ArrowRight,
    Bell,
  ],
  [
    MdHome,
    MdGridView,
    MdFavorite,
    MdPerson,
    MdSearch,
    MdShoppingBag,
    MdShoppingCart,
    MdPhone,
    MdLocationOn,
    MdSettings,
    MdBookmark,
    MdMail,
    MdMenu,
    MdStar,
    MdCalendarToday,
    MdChat,
    MdExplore,
    MdAdd,
    MdArrowForward,
    MdNotifications,
  ],
  [
    HiOutlineHome,
    HiOutlineSquares2X2,
    HiOutlineHeart,
    HiOutlineUser,
    HiOutlineMagnifyingGlass,
    HiOutlineShoppingBag,
    HiOutlineShoppingCart,
    HiOutlinePhone,
    HiOutlineMapPin,
    HiOutlineCog6Tooth,
    HiOutlineBookmark,
    HiOutlineEnvelope,
    HiOutlineBars3,
    HiOutlineStar,
    HiOutlineCalendar,
    HiOutlineChatBubbleOvalLeft,
    HiOutlineGlobeAlt,
    HiOutlinePlus,
    HiOutlineArrowRight,
    HiOutlineBell,
  ],
]
export function VectorIcon({ p }: { p: Dict }) {
  if (p.icon === "Custom" && p.iconSVG)
    return (
      <img
        alt={p.alt || ""}
        src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(p.iconSVG)}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    )
  const Icon = icons[iconFamilies.indexOf(p.iconSet)]?.[glyphs.indexOf(p.icon)] || House
  return (
    <Icon
      size="100%"
      aria-hidden={!p.alt}
      aria-label={p.alt || undefined}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  )
}
