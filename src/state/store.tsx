import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { DEALS, SIGNATURES, TARGET, TASKS, THREADS, type Deal, type Signature, type StageId, type Task, type Thread } from '../data/crm';

export const PAGES = ['icmal', 'sovdelesmeler', 'elaqeler', 'sirketler', 'tapsiriqlar', 'gelenler', 'teqvim', 'hesabatlar', 'ayarlar', 'destek', 'hedef'] as const;
export type Page = (typeof PAGES)[number];
export type Period = 30 | 90 | 365;

interface Data {
  deals: Deal[];
  tasks: Task[];
  threads: Thread[];
  signatures: (Signature & { reminded?: boolean })[];
  target: number;
  period: Period;
  name: string;
  tilt: boolean;
  motion: boolean;
  night: boolean;
}

const START: Data = {
  deals: DEALS,
  tasks: TASKS,
  threads: THREADS,
  signatures: SIGNATURES,
  target: TARGET,
  period: 90,
  name: 'Tural',
  tilt: true,
  motion: true,
  night: false,
};

type Action =
  | { type: 'set'; patch: Partial<Data> }
  | { type: 'saveDeal'; deal: Deal }
  | { type: 'moveDeal'; id: number; stage: StageId; date?: string }
  | { type: 'removeDeal'; id: number }
  | { type: 'addTask'; task: Omit<Task, 'id' | 'done'> }
  | { type: 'toggleTask'; id: number }
  | { type: 'openThread'; id: number }
  | { type: 'archiveThread'; id: number }
  | { type: 'reply'; id: number; text: string; at: string }
  | { type: 'remind'; id: number }
  | { type: 'reset' };

const nextId = (items: { id: number }[]) => Math.max(0, ...items.map((item) => item.id)) + 1;

function reduce(data: Data, action: Action): Data {
  switch (action.type) {
    case 'set':
      return { ...data, ...action.patch };
    case 'saveDeal':
      return action.deal.id
        ? { ...data, deals: data.deals.map((deal) => (deal.id === action.deal.id ? action.deal : deal)) }
        : { ...data, deals: [{ ...action.deal, id: nextId(data.deals) }, ...data.deals] };
    case 'moveDeal':
      return { ...data, deals: data.deals.map((deal) => (deal.id === action.id ? { ...deal, stage: action.stage, date: action.date ?? deal.date } : deal)) };
    case 'removeDeal':
      return { ...data, deals: data.deals.filter((deal) => deal.id !== action.id) };
    case 'addTask':
      return { ...data, tasks: [...data.tasks, { ...action.task, id: nextId(data.tasks), done: false }] };
    case 'toggleTask':
      return { ...data, tasks: data.tasks.map((task) => (task.id === action.id ? { ...task, done: !task.done } : task)) };
    case 'openThread':
      return { ...data, threads: data.threads.map((thread) => (thread.id === action.id ? { ...thread, unread: false } : thread)) };
    case 'archiveThread':
      return { ...data, threads: data.threads.map((thread) => (thread.id === action.id ? { ...thread, archived: !thread.archived, unread: false } : thread)) };
    case 'reply':
      return {
        ...data,
        threads: data.threads.map((thread) =>
          thread.id === action.id ? { ...thread, when: 'İndi', messages: [...thread.messages, { mine: true, text: action.text, at: action.at }] } : thread,
        ),
      };
    case 'remind':
      return {
        ...data,
        signatures: data.signatures.map((item) => (item.id === action.id ? { ...item, failed: false, sent: 'indi', reminded: true } : item)),
      };
    case 'reset':
      return START;
  }
}

const KEY = 'byvalizada-dashboard-v1';

function load(): Data {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Data> | null;
    return saved ? { ...START, ...saved } : START;
  } catch {
    return START;
  }
}

const readPage = (): Page => {
  const hash = window.location.hash.slice(1);
  return PAGES.includes(hash as Page) ? (hash as Page) : 'icmal';
};

interface Store {
  data: Data;
  dispatch: (action: Action) => void;
  page: Page;
  go: (page: Page) => void;
  stage: StageId;
  setStage: (stage: StageId) => void;
  /** The deal open in the dialog: a record, 'new', or nothing. */
  editing: Deal | 'new' | null;
  edit: (deal: Deal | 'new' | null) => void;
  targetOpen: boolean;
  setTargetOpen: (open: boolean) => void;
  toast: string;
  say: (text: string) => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reduce, undefined, load);
  const [page, setPage] = useState<Page>(readPage);
  const [stage, setStage] = useState<StageId>('proposal');
  const [editing, edit] = useState<Deal | 'new' | null>(null);
  const [targetOpen, setTargetOpen] = useState(false);
  const [toast, setToast] = useState('');
  const timer = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // Private windows can refuse storage; the page still works without it.
    }
  }, [data]);

  useEffect(() => {
    const onHash = () => setPage(readPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((next: Page) => {
    window.location.hash = next;
  }, []);

  const say = useCallback((text: string) => {
    window.clearTimeout(timer.current);
    setToast(text);
    timer.current = window.setTimeout(() => setToast(''), 3200);
  }, []);

  const store = useMemo(
    () => ({ data, dispatch, page, go, stage, setStage, editing, edit, targetOpen, setTargetOpen, toast, say }),
    [data, page, go, stage, editing, targetOpen, toast, say],
  );
  return <StoreContext value={store}>{children}</StoreContext>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore needs a StoreProvider above it');
  return store;
}
