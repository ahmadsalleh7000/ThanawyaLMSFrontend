import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right.mjs';
import Award from 'lucide-react/dist/esm/icons/award.mjs';
import Bell from 'lucide-react/dist/esm/icons/bell.mjs';
import BookOpen from 'lucide-react/dist/esm/icons/book-open.mjs';
import Bookmark from 'lucide-react/dist/esm/icons/bookmark.mjs';
import ChartNoAxesColumnIncreasing from 'lucide-react/dist/esm/icons/chart-no-axes-column-increasing.mjs';
import Check from 'lucide-react/dist/esm/icons/check.mjs';
import Clock3 from 'lucide-react/dist/esm/icons/clock-3.mjs';
import Code2 from 'lucide-react/dist/esm/icons/code-2.mjs';
import BrainCircuit from 'lucide-react/dist/esm/icons/brain-circuit.mjs';
import Database from 'lucide-react/dist/esm/icons/database.mjs';
import Download from 'lucide-react/dist/esm/icons/download.mjs';
import Filter from 'lucide-react/dist/esm/icons/list-filter.mjs';
import Flag from 'lucide-react/dist/esm/icons/flag.mjs';
import Globe from 'lucide-react/dist/esm/icons/globe.mjs';
import Eye from 'lucide-react/dist/esm/icons/eye.mjs';
import EyeOff from 'lucide-react/dist/esm/icons/eye-off.mjs';
import LockKeyhole from 'lucide-react/dist/esm/icons/lock-keyhole.mjs';
import Moon from 'lucide-react/dist/esm/icons/moon.mjs';
import Pencil from 'lucide-react/dist/esm/icons/pencil.mjs';
import Play from 'lucide-react/dist/esm/icons/play.mjs';
import Plus from 'lucide-react/dist/esm/icons/plus.mjs';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw.mjs';
import Search from 'lucide-react/dist/esm/icons/search.mjs';
import SlidersHorizontal from 'lucide-react/dist/esm/icons/sliders-horizontal.mjs';
import Star from 'lucide-react/dist/esm/icons/star.mjs';
import Sun from 'lucide-react/dist/esm/icons/sun.mjs';
import SunMoon from 'lucide-react/dist/esm/icons/sun-moon.mjs';
import Flame from 'lucide-react/dist/esm/icons/flame.mjs';
import Target from 'lucide-react/dist/esm/icons/target.mjs';
import Upload from 'lucide-react/dist/esm/icons/upload.mjs';
import Users from 'lucide-react/dist/esm/icons/users.mjs';
import X from 'lucide-react/dist/esm/icons/x.mjs';
import LogIn from 'lucide-react/dist/esm/icons/log-in.mjs';
import LogOut from 'lucide-react/dist/esm/icons/log-out.mjs';
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard.mjs';
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs';
import CircleHelp from 'lucide-react/dist/esm/icons/circle-help.mjs';
import UserRound from 'lucide-react/dist/esm/icons/user-round.mjs';
import WalletCards from 'lucide-react/dist/esm/icons/wallet-cards.mjs';
import ReceiptText from 'lucide-react/dist/esm/icons/receipt-text.mjs';
import House from 'lucide-react/dist/esm/icons/house.mjs';
import Maximize2 from 'lucide-react/dist/esm/icons/maximize-2.mjs';
import Minimize2 from 'lucide-react/dist/esm/icons/minimize-2.mjs';
import MessageCircle from 'lucide-react/dist/esm/icons/message-circle.mjs';
import PanelsTopLeft from 'lucide-react/dist/esm/icons/panels-top-left.mjs';
import Reply from 'lucide-react/dist/esm/icons/reply.mjs';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.mjs';
import Ellipsis from 'lucide-react/dist/esm/icons/ellipsis.mjs';
import SquareTerminal from 'lucide-react/dist/esm/icons/square-terminal.mjs';

const icons = {
  arrow: ArrowRight,
  award: Award,
  bell: Bell,
  book: BookOpen,
  bookmark: Bookmark,
  chart: ChartNoAxesColumnIncreasing,
  check: Check,
  clock: Clock3,
  code: Code2,
  brain: BrainCircuit,
  database: Database,
  download: Download,
  edit: Pencil,
  eye: Eye,
  eyeOff: EyeOff,
  filter: Filter,
  flag: Flag,
  globe: Globe,
  lock: LockKeyhole,
  moon: Moon,
  login: LogIn,
  logout: LogOut,
  dashboard: LayoutDashboard,
  calendar: CalendarDays,
  help: CircleHelp,
  user: UserRound,
  play: Play,
  plus: Plus,
  refresh: RefreshCw,
  search: Search,
  sort: SlidersHorizontal,
  star: Star,
  sun: Sun,
  sunMoon: SunMoon,
  flame: Flame,
  target: Target,
  upload: Upload,
  users: Users,
  wallet: WalletCards,
  receipt: ReceiptText,
  home: House,
  maximize: Maximize2,
  minimize: Minimize2,
  comment: MessageCircle,
  layout: PanelsTopLeft,
  reply: Reply,
  trash: Trash2,
  more: Ellipsis,
  terminal: SquareTerminal,
  x: X,
};

export default function Icon({ name, size = 20, className = '', label }) {
  const Component = icons[name];
  if (!Component) return null;

  return (
    <Component
      className={`icon icon-${name} ${className}`}
      size={size}
      strokeWidth={1.8}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
    />
  );
}
