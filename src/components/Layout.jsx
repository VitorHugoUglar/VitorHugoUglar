import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Calculator,
  History,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import Avatar from './Avatar'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/calculadora', label: 'Calculadora', icon: Calculator },
  { to: '/historico', label: 'Histórico', icon: History },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
]

function NavItem({ to, label, icon: Icon, end, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ' +
        (isActive
          ? 'bg-brand-blue/10 text-brand-blue dark:bg-brand-blue/15'
          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5')
      }
    >
      <Icon size={19} />
      {label}
    </NavLink>
  )
}

export default function Layout() {
  const { user, profile, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen lg:flex">
      {/* ---- Sidebar (desktop) ---- */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-light-border bg-light-card/60 p-4 dark:border-dark-border dark:bg-dark-card/40 lg:flex lg:fixed lg:inset-y-0">
        <div className="px-2 py-3">
          <Logo />
        </div>
        <nav className="mt-4 flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
        </nav>
        <button onClick={handleLogout} className="pc-btn-ghost mt-2 justify-start">
          <LogOut size={18} /> Sair
        </button>
      </aside>

      {/* ---- Conteúdo ---- */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-light-border bg-light-bg/80 px-4 py-3 backdrop-blur-md dark:border-dark-border dark:bg-dark-bg/80 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="pc-btn-ghost h-9 w-9 !px-0 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu"
            >
              <Menu size={20} />
            </button>
            <div className="lg:hidden">
              <Logo size={30} />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <button
              onClick={() => navigate('/configuracoes')}
              className="flex items-center gap-2.5 rounded-xl border border-light-border px-2 py-1.5 transition hover:bg-gray-100 dark:border-dark-border dark:hover:bg-white/5"
            >
              <Avatar nome={profile?.nome || user?.nome} foto={profile?.foto} size={30} />
              <span className="hidden max-w-[120px] truncate text-sm font-medium sm:inline">
                {(profile?.nome || user?.nome || '').split(' ')[0]}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* ---- Drawer mobile ---- */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-light-border bg-light-card p-4 dark:border-dark-border dark:bg-dark-card">
            <div className="flex items-center justify-between px-2 py-2">
              <Logo />
              <button className="pc-btn-ghost h-9 w-9 !px-0" onClick={() => setMobileOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <nav className="mt-4 flex flex-1 flex-col gap-1">
              {NAV.map((item) => (
                <NavItem key={item.to} {...item} onClick={() => setMobileOpen(false)} />
              ))}
            </nav>
            <button onClick={handleLogout} className="pc-btn-ghost justify-start">
              <LogOut size={18} /> Sair
            </button>
          </div>
        </div>
      )}

      {/* ---- Bottom nav (mobile) ---- */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-light-border bg-light-card/95 px-2 py-1.5 backdrop-blur-md dark:border-dark-border dark:bg-dark-card/95 lg:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              'flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium transition ' +
              (isActive ? 'text-brand-blue' : 'text-gray-500 dark:text-gray-400')
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
