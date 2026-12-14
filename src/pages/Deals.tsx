import { useState } from 'react';
import { Plus } from 'lucide-react';
import { STAGES, TODAY, type StageId } from '../data/crm';
import { companyName, inStage, money, openDeals, shortDate, shortMoney, sum, toDay } from '../data/select';
import { at, Head, SERVICE_ICONS, STAGE_ICONS } from '../components/ui';
import { useStore } from '../state/store';

export function Deals() {
  const { data, dispatch, edit, say } = useStore();
  const [over, setOver] = useState<StageId | null>(null);
  const open = openDeals(data.deals);

  const drop = (id: number, stage: StageId) => {
    setOver(null);
    const deal = data.deals.find((item) => item.id === id);
    if (!deal || deal.stage === stage) return;
    const closed = stage === 'won' || stage === 'lost';
    dispatch({ type: 'moveDeal', id, stage, ...(closed ? { date: toDay(TODAY) } : {}) });
    say(`${deal.title}: ${STAGES.find((item) => item.id === stage)!.name}`);
  };

  return (
    <>
      <Head title="Sövdələşmələr" note={`${open.length} açıq · ${money(sum(open))}. Kartı başqa sütuna çəkin və ya açıb mərhələni dəyişin.`}>
        <button type="button" className="primary" onClick={() => edit('new')}>
          <Plus aria-hidden="true" /> Yeni
        </button>
      </Head>
      <div className="board" tabIndex={0} role="group" aria-label="Mərhələlər, yana sürüşdürün">
        {STAGES.map((stage, column) => {
          const Icon = STAGE_ICONS[stage.id];
          const deals = inStage(data.deals, stage.id).sort((a, b) => b.date.localeCompare(a.date));
          return (
            <section
              key={stage.id}
              className="lane rise"
              style={at(column + 1)}
              data-stage={stage.id}
              data-over={over === stage.id || undefined}
              aria-label={`${stage.name}, ${deals.length} sövdələşmə`}
              onDragOver={(event) => {
                event.preventDefault();
                setOver(stage.id);
              }}
              onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node) && setOver(null)}
              onDrop={(event) => drop(Number(event.dataTransfer.getData('text/plain')), stage.id)}
            >
              <header>
                <Icon aria-hidden="true" />
                <h2>{stage.name}</h2>
                <small>{shortMoney(sum(deals))}</small>
              </header>
              <ul>
                {deals.map((deal) => {
                  const Service = SERVICE_ICONS[deal.service];
                  return (
                    <li key={deal.id}>
                      <button type="button" className="deal-card" draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', String(deal.id))} onClick={() => edit(deal)}>
                        <strong>{deal.title}</strong>
                        <small>{companyName(deal.company)}</small>
                        <span>
                          <i className="tile" data-service={deal.service} aria-hidden="true">
                            <Service />
                          </i>
                          <b>{money(deal.value)}</b>
                          <time dateTime={deal.date}>{shortDate(deal.date)}</time>
                        </span>
                      </button>
                    </li>
                  );
                })}
                {deals.length === 0 && <li className="empty">Boşdur</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
