'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect, Fragment } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface NavLink {
  href?: string;
  label: string;
  adminOnly?: boolean;
  children?: NavLink[];
  dropdownId?: string;
}

interface Props {
  links: NavLink[];
  isAuthenticated: boolean;
  isAdmin?: boolean;
  onLinkClick?: () => void;
  variant?: 'desktop' | 'mobile';
}

function DropdownMenu({ link, isOpen, isMobile, isAdmin, pathname, onLinkClick, dropdownId }: {
  link: NavLink;
  isOpen: boolean;
  isMobile: boolean;
  isAdmin: boolean;
  pathname: string;
  onLinkClick?: () => void;
  dropdownId: string;
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        // Find the parent Nav component's setOpenDropdown via event
        window.dispatchEvent(new CustomEvent('close-dropdown'));
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => window.dispatchEvent(new CustomEvent('toggle-dropdown', { detail: { id: dropdownId } }))}
        className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
          isOpen
            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {link.label}
        {isMobile ? (
          <ChevronRight className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
        ) : (
          <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        )}
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 min-w-[180px] rounded-lg bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-800 py-1 z-50 animate-in fade-in-0 zoom-in-95">
          {link.children?.filter(child => {
            if (child.adminOnly && !isAdmin) return false;
            return true;
          }).map((child) => (
            <Link
              key={child.href}
              href={child.href as string}
              onClick={onLinkClick}
              className={`block px-4 py-2 text-sm transition-colors ${
                pathname === child.href
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Nav({ links, isAuthenticated, isAdmin = false, onLinkClick, variant = 'desktop' }: Props) {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const filteredLinks = links.filter((link) => {
    if (!isAuthenticated && link.href !== '/' && !link.children) return false;
    if (link.adminOnly && !isAdmin) return false;
    return true;
  });

  // Get the identifier for a link (use href, dropdownId, or label)
  const getDropdownId = (link: NavLink): string => {
    return link.dropdownId || link.href || link.label;
  };

  useEffect(() => {
    const handleToggle = (event: CustomEvent) => {
      const dropdownId = event.detail?.id;
      if (dropdownId) {
        setOpenDropdown(openDropdown === dropdownId ? null : dropdownId);
      }
    };
    const handleClose = () => setOpenDropdown(null);

    window.addEventListener('toggle-dropdown', handleToggle as EventListener);
    window.addEventListener('close-dropdown', handleClose);
    return () => {
      window.removeEventListener('toggle-dropdown', handleToggle as EventListener);
      window.removeEventListener('close-dropdown', handleClose);
    };
  }, [openDropdown]);

  const renderLink = (link: NavLink, isMobile = false) => {
    const isActive = link.href ? pathname === link.href : false;
    const hasChildren = link.children && link.children.length > 0;
    const dropdownId = getDropdownId(link);
    const isOpen = openDropdown === dropdownId;

    if (hasChildren) {
      return (
        <DropdownMenu
          link={link}
          isOpen={isOpen}
          isMobile={isMobile}
          isAdmin={isAdmin}
          pathname={pathname}
          onLinkClick={onLinkClick}
          dropdownId={dropdownId}
        />
      );
    }

    if (!link.href) return null;

    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={onLinkClick}
        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        {link.label}
      </Link>
    );
  };

  if (variant === 'mobile') {
    return (
      <nav className="flex flex-col gap-1">
        {filteredLinks.map((link, index) => (
          <Fragment key={link.href ?? `nav-${index}`}>
            {renderLink(link, true)}
          </Fragment>
        ))}
      </nav>
    );
  }

  return (
    <nav className="hidden md:flex items-center gap-1">
      {filteredLinks.map((link, index) => (
        <Fragment key={link.href ?? `nav-${index}`}>
          {renderLink(link)}
        </Fragment>
      ))}
    </nav>
  );
}