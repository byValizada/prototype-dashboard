import { Building2, CalendarDays, ChartColumn, ChevronRight, CircleQuestionMark, Clock, Inbox, LayoutGrid, ListChecks, Menu, Settings, Tag, Target, UserRound, type LucideIcon } from 'lucide-react';
import { EVENTS } from '../data/crm';
import { dayDistance } from '../data/select';
import { useStore, type Page } from '../state/store';
import { at, Avatar } from './ui';

const MAIN: { page: Page; name: string; icon: LucideIcon }[] = [
  { page: 'icmal', name: 'İcmal', icon: LayoutGrid },
  { page: 'sovdelesmeler', name: 'Sövdələşmələr', icon: Tag },
  { page: 'elaqeler', name: 'Əlaqələr', icon: UserRound },
  { page: 'sirketler', name: 'Şirkətlər', icon: Building2 },
  { page: 'tapsiriqlar', name: 'Tapşırıqlar', icon: ListChecks },
  { page: 'gelenler', name: 'Gələnlər', icon: Inbox },
  { page: 'teqvim', name: 'Təqvim', icon: CalendarDays },
  { page: 'hesabatlar', name: 'Hesabatlar', icon: ChartColumn },
  { page: 'hedef', name: 'Hədəf', icon: Target },
];
const REST: typeof MAIN = [
  { page: 'ayarlar', name: 'Ayarlar', icon: Settings },
  { page: 'destek', name: 'Dəstək', icon: CircleQuestionMark },
];

function useBadges(): Partial<Record<Page, number>> {
  const { data } = useStore();
  return {
    tapsiriqlar: data.tasks.filter((task) => !task.done && dayDistance(task.date) <= 0).length,
    gelenler: data.threads.filter((thread) => thread.unread && !thread.archived).length,
  };
}

export function NavItem({ item, badge, index, onGo }: { item: (typeof MAIN)[number]; badge?: number | undefined; index: number; onGo?: () => void }) {
  const { page, go } = useStore();
  const Icon = item.icon;
  return (
    <li className="rise" style={at(index)} data-page={item.page}>
      <button
        type="button"
        className="nav-item"
        aria-current={page === item.page ? 'page' : undefined}
        title={item.name}
        onClick={() => {
          go(item.page);
          onGo?.();
        }}
      >
        <Icon aria-hidden="true" />
        <span>{item.name}</span>
        {!!badge && (
          <b className="badge">
            {badge}
            <span className="sr-only"> gözləyir</span>
          </b>
        )}
      </button>
    </li>
  );
}

export function Side() {
  const { go } = useStore();
  const badges = useBadges();
  const next = EVENTS.filter((event) => dayDistance(event.date) === 1).sort((a, b) => a.time.localeCompare(b.time))[0];
  return (
    <aside className="panel side">
      <button type="button" className="brand" onClick={() => go('ayarlar')} aria-label="byvalizada, veb studiya. Ayarları aç">
        <Avatar text="TV" tone={4} />
        <span>
          <strong>byvalizada</strong>
          <small>Veb studiya</small>
        </span>
        <ChevronRight aria-hidden="true" />
      </button>
      <nav aria-label="Bölmələr">
        <ul>
          {MAIN.map((item, index) => (
            <NavItem key={item.page} item={item} badge={badges[item.page]} index={index + 1} />
          ))}
        </ul>
        <ul>
          {REST.map((item, index) => (
            <NavItem key={item.page} item={item} index={index + 10} />
          ))}
        </ul>
      </nav>
      {next && (
        <button type="button" className="next-event rise" style={at(12)} onClick={() => go('teqvim')}>
          <span>
            <Clock aria-hidden="true" /> Sabah · {next.time}
          </span>
          <strong>{next.title}</strong>
          <small>{next.place}</small>
        </button>
      )}
    </aside>
  );
}

const TABS: Page[] = ['icmal', 'sovdelesmeler', 'hedef', 'tapsiriqlar'];

export function TabBar({ onMore, more }: { onMore: () => void; more: boolean }) {
  const { page, go } = useStore();
  const badges = useBadges();
  return (
    <nav className="tabs" aria-label="Bölmələr">
      {MAIN.filter((item) => TABS.includes(item.page))
        .sort((a, b) => TABS.indexOf(a.page) - TABS.indexOf(b.page))
        .map((item) => {
          const Icon = item.icon;
          const badge = badges[item.page];
          return (
            <button key={item.page} type="button" aria-current={page === item.page ? 'page' : undefined} onClick={() => go(item.page)}>
              <Icon aria-hidden="true" />
              <span>{item.page === 'sovdelesmeler' ? 'Satış' : item.name}</span>
              {!!badge && <b className="badge">{badge}</b>}
            </button>
          );
        })}
      <button type="button" aria-expanded={more} aria-current={!TABS.includes(page) ? 'page' : undefined} onClick={onMore}>
        <Menu aria-hidden="true" />
        <span>Digər</span>
        {!!badges.gelenler && <b className="badge">{badges.gelenler}</b>}
      </button>
    </nav>
  );
}

export function MoreList({ onDone }: { onDone: () => void }) {
  const badges = useBadges();
  return (
    <ul className="more-list">
      {[...MAIN, ...REST]
        .filter((item) => !TABS.includes(item.page))
        .map((item, index) => (
          <NavItem key={item.page} item={item} badge={badges[item.page]} index={index} onGo={onDone} />
        ))}
    </ul>
  );
}
