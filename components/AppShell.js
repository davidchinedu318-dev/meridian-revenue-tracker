'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './StoreProvider';
import { BrandMark, IconDashboard, IconList, IconSliders, IconMenu, IconX } from './Icons';
import { initials } from '@/lib/format';

const NAV = [
  { href: '/', label: 'Dashboard', icon: IconDashboard },
  { href: '/transactions', label: 'Transactions', icon: IconList },
  { href: '/settings', label: 'Settings', icon: IconSliders },
];

function Shell({ children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { settings } = useStore();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="shell">
      <header className="topbar">
        <button
          className="icon-btn on-dark"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <IconX /> : <IconMenu />}
        </button>
        <span className="brand-name">Tally</span>
      </header>

      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="brand">
          <BrandMark />
          <span className="brand-name">Tally</span>
        </div>

        <nav className="nav" aria-label="Main">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`nav-link ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="workspace">
          <span className="avatar">{initials(settings.businessName)}</span>
          <div className="workspace-text">
            <strong>{settings.businessName}</strong>
            <span>{settings.currency} workspace</span>
          </div>
        </div>
      </aside>

      {open && <button className="scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <main className="main">{children}</main>
    </div>
  );
}

export default function AppShell({ children }) {
  return (
    <StoreProvider>
      <Shell>{children}</Shell>
    </StoreProvider>
  );
}
