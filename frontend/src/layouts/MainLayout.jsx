import { useState } from 'react'
import { LuBanknote, LuHistory, LuLayoutDashboard, LuLogOut, LuPanelLeftClose, LuPanelLeftOpen, LuScanBarcode, LuScanLine, LuUser, LuUserCheck, LuUsers } from 'react-icons/lu'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { errorMessage } from '../api/client.js'
import logo from '../assets/ventasha-logo.png'
import { useAuth } from '../auth/context.js'
import Avatar from '../components/Avatar.jsx'
import { toast } from '../lib/toast.js'

const PAGES = [
  { to: '/', label: 'Dashboard', icon: LuLayoutDashboard },
  { to: '/check-in', label: 'Check-in', icon: LuUserCheck },
  { to: '/users', label: 'Users', icon: LuUsers, admin: true },
  { to: '/barcode', label: 'Barcode', icon: LuScanBarcode, admin: true },
  { to: '/revenue', label: 'Revenue', icon: LuBanknote, admin: true },
  { to: '/activity', label: 'Activity', icon: LuHistory, admin: true, noTab: true }, // phones: in the account menu, the bar is full
]

const COLLAPSED_KEY = 'sidebar-collapsed'

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1'
  } catch {
    return false
  }
}

function Brand({ hideName }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <img src={logo} alt="" className="size-11 shrink-0" />
      <p className={`min-w-0 leading-tight whitespace-nowrap ${hideName ? 'sr-only' : ''}`}>
        <span className="block font-semibold">Ventasha</span>
        <span className="block text-xs text-muted">Resort and Pavilion</span>
      </p>
    </div>
  )
}

const TAB = 'flex h-full flex-1 flex-col items-center justify-center gap-1 text-xs font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-sun focus-visible:ring-inset'

// Phones: a blue bar with Check-in as the raised round button in the middle, half of the other pages on each side.
function PhoneNav({ pages }) {
  const others = pages.filter((p) => p.to !== '/check-in' && !p.noTab)
  const half = Math.ceil(others.length / 2)
  const tab = ({ to, label, icon: Icon }) => (
    <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `${TAB} ${isActive ? 'text-sun' : 'text-white'}`}>
      <Icon size={21} aria-hidden="true" />{label}
    </NavLink>
  )
  return (
    <nav aria-label="Main" className="relative pb-[env(safe-area-inset-bottom)]">
      {/* Frosted glass: this layer blurs the page behind the bar, the curve and the button. A filter or opacity on a parent would switch it off. */}
      <div className="pointer-events-none absolute inset-x-0 -top-12 bottom-0 mask-[linear-gradient(transparent,#000_3rem)] backdrop-blur-lg" aria-hidden="true" />
      <div className="absolute inset-0 flex flex-col opacity-95 drop-shadow-[0_-3px_10px_rgb(12_35_64/0.25)]" aria-hidden="true">
        <div className="flex h-18 text-accent">
          <div className="flex-1 rounded-tl-3xl bg-accent" />
          <svg viewBox="0 0 112 72" className="-mx-px h-18 w-28 shrink-0"><path fill="currentColor" d="M0 0H6C14 0 17 4 19 10A38 38 0 0 0 93 10C95 4 98 0 106 0H112V72H0Z" /></svg>
          <div className="flex-1 rounded-tr-3xl bg-accent" />
        </div>
        <div className="-mt-px flex-1 bg-accent" />
      </div>
      <div className="relative flex h-18 items-center px-1">
        <div className="flex h-full flex-1">{others.slice(0, half).map(tab)}</div>
        <NavLink to="/check-in" className="group relative flex h-full w-24 shrink-0 items-end justify-center pb-2.5 text-xs font-medium text-white outline-none">
          <span className="absolute -top-7.5 left-1/2 grid size-15 -translate-x-1/2 place-items-center rounded-full bg-accent text-sun shadow-lg shadow-ink/40 group-focus-visible:ring-3 group-focus-visible:ring-sun group-active:scale-95"><LuScanLine size={28} aria-hidden="true" /></span>
          Check-in
        </NavLink>
        <div className="flex h-full flex-1">
          {others.slice(half).map(tab)}
          {/* Staff have one other page: their profile fills the empty side. */}
          {others.length === 1 && tab({ to: '/profile', label: 'Profile', icon: LuUser })}
        </div>
      </div>
    </nav>
  )
}

// Sidebar on computers (can shrink to icons), bar at the bottom on phones.
export default function MainLayout() {
  const { user, signOut } = useAuth()
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const pages = PAGES.filter((p) => !p.admin || user.role === 'admin')
  const leave = () => signOut().catch((e) => toast.error(errorMessage(e)))
  const fullPage = pathname.startsWith('/profile') // on phones: no bars, it has its own back button
  const ToggleIcon = collapsed ? LuPanelLeftOpen : LuPanelLeftClose

  function toggle() {
    setCollapsed(!collapsed)
    try {
      localStorage.setItem(COLLAPSED_KEY, collapsed ? '0' : '1')
    } catch {
      // storage blocked: the choice just lasts for this visit
    }
  }

  return (
    <div className={`min-h-dvh transition-[padding] duration-200 motion-reduce:transition-none ${collapsed ? 'lg:pl-18' : 'lg:pl-64'}`}>
      {!fullPage && <header data-aos="fade-down" className="flex items-center justify-between border-b border-line bg-surface px-4 py-2 lg:hidden">
        <Brand />
        <Link to="/profile" aria-label="Profile" className="rounded-full ring-2 ring-accent/25 outline-none focus-visible:ring-accent active:scale-95"><Avatar size="size-11" /></Link>
      </header>}

      {!fullPage && <div data-aos="fade-up" className="fixed inset-x-0 bottom-0 z-20 lg:hidden"><PhoneNav pages={pages} /></div>}

      <div data-aos="fade-right" className="fixed inset-y-0 left-0 z-20 hidden lg:block">
        <div className={`flex h-full flex-col overflow-x-hidden overflow-y-auto border-r border-line bg-surface transition-[width] duration-200 motion-reduce:transition-none ${collapsed ? 'w-18' : 'w-64'}`}>
          <div className={`flex shrink-0 items-center gap-2 px-3.5 pt-4 pb-5 ${collapsed ? 'flex-col' : 'justify-between'}`}>
            <Brand hideName={collapsed} />
            <button type="button" className="btn-icon shrink-0" onClick={toggle} aria-expanded={!collapsed} aria-label="Sidebar" title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><ToggleIcon size={18} /></button>
          </div>

          <nav aria-label="Main" className="flex flex-1 flex-col gap-1 px-3">
            {pages.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `flex min-h-10 items-center gap-3 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset ${isActive ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-hover hover:text-ink'}`
                }
              >
                <Icon size={19} className="shrink-0" aria-hidden="true" />
                <span className={collapsed ? 'sr-only' : ''}>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className={`flex shrink-0 items-center gap-3 border-t border-line p-3.5 ${collapsed ? 'flex-col' : ''}`}>
            {!collapsed && (
              <Link to="/profile" title="Profile" className="-m-1.5 flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1.5 outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-accent">
                <Avatar size="size-9" />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted">{user.role === 'admin' ? 'Admin' : 'Staff'}</p>
                </div>
              </Link>
            )}
            {collapsed && <Link to="/profile" className="shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="Profile" title="Profile"><Avatar size="size-9" /></Link>}
            <button type="button" className="btn-icon shrink-0" onClick={leave} aria-label="Log out" title="Log out"><LuLogOut size={18} /></button>
          </div>
        </div>
      </div>

      <main key={pathname} className="mx-auto max-w-6xl px-4 pt-6 pb-32 lg:px-8 lg:py-8">
        <Outlet />
      </main>
    </div>
  )
}
