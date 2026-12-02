import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ADMIN_SECTIONS,
  activeNavEntry,
  groupId,
  type NavGroup,
  type NavItem,
  type NavSection,
} from './admin-nav';

const CLOSED_SECTIONS_KEY = 'admin-nav-closed-sections';

function readClosedSections(): string[] {
  try {
    const raw = localStorage.getItem(CLOSED_SECTIONS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeClosedSections(keys: string[]) {
  try {
    localStorage.setItem(CLOSED_SECTIONS_KEY, JSON.stringify(keys));
  } catch {
    // Private mode: the choice just isn't remembered.
  }
}

/** Which sub-menu is open in each section, as of the page it was chosen on. */
interface OpenState {
  path: string;
  open: Record<string, string | null>;
}

const rowBase = 'flex w-full items-center rounded-md text-sm font-medium transition-colors';
const idle = 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground';
const current = 'bg-sidebar-primary text-sidebar-primary-foreground';

/**
 * The admin sidebar: a menu per product (Architecto, Lamma), each holding
 * sub-menus. Only the sub-menu of the current page opens by itself; opening
 * another closes the one before it in that menu.
 */
export function AdminSidebarNav({ compact }: { compact: boolean }) {
  const { pathname } = useLocation();
  const active = activeNavEntry(pathname);
  const [closedSections, setClosedSections] = useState<string[]>(readClosedSections);
  const [state, setState] = useState<OpenState>({ path: '', open: {} });

  // A new page opens its own sub-menu; the admin's choices hold until they move on.
  const openGroups: Record<string, string | null> =
    state.path === pathname
      ? state.open
      : active
        ? { [active.section.key]: groupId(active.section, active.group) }
        : {};

  const toggleGroup = (section: NavSection, group: NavGroup) => {
    const id = groupId(section, group);
    setState({
      path: pathname,
      open: { ...openGroups, [section.key]: openGroups[section.key] === id ? null : id },
    });
  };

  const toggleSection = (section: NavSection) => {
    const next = closedSections.includes(section.key)
      ? closedSections.filter((k) => k !== section.key)
      : [...closedSections, section.key];
    setClosedSections(next);
    writeClosedSections(next);
  };

  if (compact) return <CompactNav activeTo={active?.to} />;

  return (
    <nav aria-label="Admin" className="space-y-3">
      {ADMIN_SECTIONS.map((section) => {
        // The menu holding the current page never hides it.
        const sectionOpen =
          !closedSections.includes(section.key) || active?.section.key === section.key;
        const panelId = `admin-nav-${section.key}`;
        return (
          <div key={section.key}>
            <button
              type="button"
              onClick={() => toggleSection(section)}
              aria-expanded={sectionOpen}
              aria-controls={panelId}
              className="flex w-full items-center gap-2 px-3 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <section.icon className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 text-left">{section.label}</span>
              {sectionOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </button>
            {sectionOpen && (
              <ul id={panelId} className="mt-1 space-y-0.5">
                {section.groups.map((group) => {
                  if (group.items.length === 1) {
                    return (
                      <li key={group.key}>
                        <ItemLink item={group.items[0]} icon={group.icon} label={group.label} />
                      </li>
                    );
                  }
                  const id = groupId(section, group);
                  const open = openGroups[section.key] === id;
                  const holdsActive = active?.group === group && active.section === section;
                  return (
                    <li key={group.key}>
                      <button
                        type="button"
                        onClick={() => toggleGroup(section, group)}
                        aria-expanded={open}
                        aria-controls={`admin-nav-${id}`}
                        className={cn(rowBase, 'gap-2.5 px-3 py-1.5', idle, holdsActive && 'text-foreground')}
                      >
                        <group.icon className="h-4 w-4 shrink-0" />
                        <span className="flex-1 truncate text-left">{group.label}</span>
                        <ChevronRight
                          className={cn('h-3.5 w-3.5 shrink-0 transition-transform', open && 'rotate-90')}
                        />
                      </button>
                      {open && (
                        <ul id={`admin-nav-${id}`} className="mt-0.5 space-y-0.5">
                          {group.items.map((item) => (
                            <li key={item.to}>
                              <ItemLink item={item} nested />
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

function ItemLink({
  item,
  icon,
  label,
  nested = false,
}: {
  item: NavItem;
  icon?: NavItem['icon'];
  label?: string;
  nested?: boolean;
}) {
  const Icon = icon ?? item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(rowBase, nested ? 'gap-2 py-1.5 pl-9 pr-3 text-[13px]' : 'gap-2.5 px-3 py-1.5', isActive ? current : idle)
      }
    >
      {!nested && <Icon className="h-4 w-4 shrink-0" />}
      <span className="truncate">{label ?? item.label}</span>
    </NavLink>
  );
}

/** The narrow sidebar: one icon per sub-menu, its pages in a flyout. */
function CompactNav({ activeTo }: { activeTo?: string }) {
  return (
    <nav aria-label="Admin" className="space-y-2">
      {ADMIN_SECTIONS.map((section, i) => (
        <div key={section.key} className="space-y-0.5">
          {i > 0 && <div className="border-t border-border mx-2 my-2" />}
          {section.groups.map((group) => {
            const holdsActive = group.items.some((item) => item.to === activeTo);
            if (group.items.length === 1) {
              const item = group.items[0];
              return (
                <NavLink
                  key={group.key}
                  to={item.to}
                  end={item.end}
                  title={`${section.label} · ${group.label}`}
                  className={({ isActive }) =>
                    cn(rowBase, 'justify-center h-9 w-12 mx-auto', isActive ? current : idle)
                  }
                >
                  <group.icon className="h-4 w-4 shrink-0" />
                </NavLink>
              );
            }
            return (
              <DropdownMenu key={group.key}>
                <DropdownMenuTrigger
                  title={`${section.label} · ${group.label}`}
                  className={cn(rowBase, 'justify-center h-9 w-12 mx-auto', holdsActive ? current : idle)}
                >
                  <group.icon className="h-4 w-4 shrink-0" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" className="min-w-48">
                  <DropdownMenuLabel className="text-xs text-muted-foreground">
                    {section.label} · {group.label}
                  </DropdownMenuLabel>
                  {group.items.map((item) => (
                    <DropdownMenuItem key={item.to} asChild>
                      <NavLink to={item.to} end={item.end} className="flex items-center gap-2">
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </NavLink>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
