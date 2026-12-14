import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { COMPANIES, CONTACTS, SERVICES, SOURCES, STAGES, TODAY, type Deal, type ServiceId, type Source, type StageId } from '../data/crm';
import { companyName, money, sum, toDay, wonWithin } from '../data/select';
import { useStore } from '../state/store';
import { sliderNote } from './Aside';
import { Overlay } from './ui';

function TargetForm() {
  const { data, dispatch, setTargetOpen, say } = useStore();
  const [target, setTarget] = useState(data.target);
  const total = sum(wonWithin(data.deals, data.period));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    dispatch({ type: 'set', patch: { target } });
    setTargetOpen(false);
    say(`Yeni hədəf: ${money(target)}`);
  };
  return (
    <form onSubmit={submit}>
      <output className="big-number" htmlFor="target-range">
        {money(target)}
      </output>
      <label className="field" htmlFor="target-range">
        <span>{data.period} gün üçün hədəf</span>
        <input id="target-range" type="range" min={10000} max={150000} step={1000} value={target} aria-valuetext={money(target)} onChange={(event) => setTarget(Number(event.target.value))} />
      </label>
      <p className="hint">Bu hədəflə {sliderNote(target, total)}.</p>
      <button type="submit" className="primary wide">
        Yadda saxla
      </button>
    </form>
  );
}

const EMPTY: Deal = { id: 0, title: '', company: COMPANIES[0]!.id, value: 0, stage: 'lead', service: 'site', source: 'Instagram', date: '2027-01-15' };

function DealForm({ deal }: { deal: Deal }) {
  const { dispatch, edit, say, stage } = useStore();
  const fresh = deal.id === 0;
  const [draft, setDraft] = useState<Deal>(() => (fresh && stage !== 'won' && stage !== 'lost' ? { ...deal, stage } : deal));
  const [tried, setTried] = useState(false);
  const patch = (change: Partial<Deal>) => setDraft((now) => ({ ...now, ...change }));
  const noTitle = !draft.title.trim();
  const noValue = !(draft.value > 0);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (noTitle || noValue) return;
    const closed = (draft.stage === 'won' || draft.stage === 'lost') && draft.stage !== deal.stage;
    dispatch({ type: 'saveDeal', deal: { ...draft, title: draft.title.trim(), date: closed ? toDay(TODAY) : draft.date } });
    edit(null);
    say(fresh ? `${draft.title.trim()} əlavə olundu` : 'Dəyişiklik saxlandı');
  };

  return (
    <form onSubmit={submit} noValidate>
      <label className="field">
        <span>Ad</span>
        <input value={draft.title} placeholder="Məsələn, onlayn mağaza" aria-invalid={tried && noTitle} aria-describedby="title-error" onChange={(event) => patch({ title: event.target.value })} />
        {tried && noTitle && <em id="title-error">Sövdələşməyə ad verin.</em>}
      </label>
      <div className="pair">
        <label className="field">
          <span>Şirkət</span>
          <select value={draft.company} onChange={(event) => patch({ company: event.target.value })}>
            {COMPANIES.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Məbləğ, ₼</span>
          <input type="number" inputMode="numeric" min={1} value={draft.value || ''} aria-invalid={tried && noValue} aria-describedby="value-error" onChange={(event) => patch({ value: Number(event.target.value) })} />
          {tried && noValue && <em id="value-error">Sıfırdan böyük rəqəm yazın.</em>}
        </label>
        <label className="field">
          <span>Mərhələ</span>
          <select value={draft.stage} onChange={(event) => patch({ stage: event.target.value as StageId })}>
            {STAGES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Xidmət</span>
          <select value={draft.service} onChange={(event) => patch({ service: event.target.value as ServiceId })}>
            {SERVICES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Haradan gəlib</span>
          <select value={draft.source} onChange={(event) => patch({ source: event.target.value as Source })}>
            {SOURCES.map((source) => (
              <option key={source}>{source}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Tarix</span>
          <input type="date" value={draft.date} onChange={(event) => event.target.value && patch({ date: event.target.value })} />
        </label>
      </div>
      {!fresh && (
        <p className="hint">
          {companyName(draft.company)}, {CONTACTS.find((contact) => contact.company === draft.company)?.name}
        </p>
      )}
      <div className="actions">
        {!fresh && (
          <button
            type="button"
            className="danger"
            onClick={() => {
              dispatch({ type: 'removeDeal', id: deal.id });
              edit(null);
              say(`${deal.title} silindi`);
            }}
          >
            <Trash2 aria-hidden="true" /> Sil
          </button>
        )}
        <button type="submit" className="primary">
          {fresh ? 'Əlavə et' : 'Yadda saxla'}
        </button>
      </div>
    </form>
  );
}

export function Dialogs() {
  const { editing, edit, targetOpen, setTargetOpen } = useStore();
  const deal = editing === 'new' ? EMPTY : editing;
  return (
    <>
      <Overlay open={targetOpen} title="Hədəfi dəyiş" onClose={() => setTargetOpen(false)}>
        <TargetForm />
      </Overlay>
      <Overlay open={!!deal} title={editing === 'new' ? 'Yeni sövdələşmə' : (deal?.title ?? '')} onClose={() => edit(null)}>
        {deal && <DealForm key={deal.id} deal={deal} />}
      </Overlay>
    </>
  );
}
