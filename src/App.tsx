import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Check, Maximize2, Minimize2 } from 'lucide-react';
import { SignatureCard, TargetCard } from './components/Aside';
import { Dialogs } from './components/Dialogs';
import { MoreList, Side, TabBar } from './components/Side';
import { Overlay } from './components/ui';
import { calm } from './hooks/motion';
import { Calendar } from './pages/Calendar';
import { Deals } from './pages/Deals';
import { Messages } from './pages/Messages';
import { Overview } from './pages/Overview';
import { Companies, Contacts } from './pages/People';
import { Reports } from './pages/Reports';
import { Goal, Preferences, Support } from './pages/Rest';
import { Tasks } from './pages/Tasks';
import { StoreProvider, useStore, type Page } from './state/store';

const VIEWS: Record<Page, ComponentType> = {
  icmal: Overview,
  sovdelesmeler: Deals,
  elaqeler: Contacts,
  sirketler: Companies,
  tapsiriqlar: Tasks,
  gelenler: Messages,
  teqvim: Calendar,
  hesabatlar: Reports,
  ayarlar: Preferences,
  destek: Support,
  hedef: Goal,
};

/** The old page dissolves first, then the new one comes out of the haze block by block. */
function Centre() {
  const { page } = useStore();
  const [shown, setShown] = useState(page);
  const scroller = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    if (page === shown) return;
    const timer = window.setTimeout(
      () => {
        setShown(page);
        scroller.current?.scrollTo(0, 0);
      },
      calm() ? 0 : 240,
    );
    return () => window.clearTimeout(timer);
  }, [page, shown]);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-wide', wide);
  }, [wide]);

  const View = VIEWS[shown];
  return (
    <main className="panel centre">
      <div ref={scroller} className="scroller" data-view={shown}>
        <div key={shown} className={page === shown ? 'view' : 'view leaving'}>
          <View />
        </div>
      </div>
      <button type="button" className="icon-button expand" aria-pressed={wide} aria-label={wide ? 'Paneli kiçilt' : 'Paneli böyüt'} onClick={() => setWide((now) => !now)}>
        {wide ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
      </button>
    </main>
  );
}

function Room() {
  const { data, toast } = useStore();
  const [more, setMore] = useState(false);

  useEffect(() => {
    const root = document.documentElement.dataset;
    root.motion = data.motion ? 'on' : 'off';
    root.tilt = data.tilt ? 'on' : 'off';
    root.room = data.night ? 'night' : 'evening';
  }, [data.motion, data.tilt, data.night]);

  return (
    <>
      <div className="room" aria-hidden="true" />
      <div className="set">
        <Side />
        <Centre />
        <div className="wing">
          <div className="panel">
            <TargetCard />
          </div>
          <div className="panel">
            <SignatureCard />
          </div>
        </div>
      </div>
      <i className="grabber" aria-hidden="true" />
      <TabBar more={more} onMore={() => setMore(true)} />
      <Overlay open={more} title="Digər bölmələr" onClose={() => setMore(false)}>
        <MoreList onDone={() => setMore(false)} />
      </Overlay>
      <Dialogs />
      <div className="toast" role="status" data-on={!!toast || undefined}>
        {toast && (
          <>
            <Check aria-hidden="true" /> {toast}
          </>
        )}
      </div>
    </>
  );
}

export function App() {
  return (
    <StoreProvider>
      <Room />
    </StoreProvider>
  );
}
