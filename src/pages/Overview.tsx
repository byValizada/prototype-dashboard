import { useState } from 'react';
import { ArrowRight, ListFilter, Plus, Share2 } from 'lucide-react';
import { MONTHS, SERVICES, STAGES, TODAY, CONTACTS, type ServiceId } from '../data/crm';
import { companyName, dayDistance, forecast, initials, inStage, longDate, money, openBySource, openDeals, shortDate, shortMoney, sum, wonByMonth } from '../data/select';
import { Bars, LineChart } from '../components/charts';
import { at, Avatar, Count, Head, Segments, SERVICE_ICONS, STAGE_ICONS } from '../components/ui';
import { useStore } from '../state/store';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Sabahınız xeyir';
  return hour >= 12 && hour < 18 ? 'Gününüz xeyir' : 'Axşamınız xeyir';
};

export function Overview() {
  const { data, stage, setStage, edit, say, go } = useStore();
  const [span, setSpan] = useState<6 | 12>(12);
  const [filtering, setFiltering] = useState(false);
  const [service, setService] = useState<ServiceId | 'all'>('all');

  const months = wonByMonth(data.deals).map((value, index) => ({ label: MONTHS[index]!, value }));
  const points = months.slice(-span);
  const chosen = STAGES.find((item) => item.id === stage)!;
  const list = inStage(data.deals, stage)
    .filter((deal) => service === 'all' || deal.service === service)
    .sort((a, b) => (stage === 'won' || stage === 'lost' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  const due = data.tasks.filter((task) => !task.done && dayDistance(task.date) <= 0).length;
  const unread = data.threads.filter((thread) => thread.unread && !thread.archived).length;

  const share = async () => {
    const text = [`${chosen.name}, ${list.length} sövdələşmə`, ...list.map((deal) => `${deal.title}, ${companyName(deal.company)}: ${money(deal.value)}`)].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      say('Siyahı kopyalandı');
    } catch {
      say('Brauzer kopyalamağa icazə vermədi');
    }
  };

  return (
    <div className="overview">
      <Head
        title={`${greeting()}${data.name ? `, ${data.name}` : ''}`}
        note={
          <>
            {longDate(TODAY)} · {due} tapşırıq · {unread} yeni mesaj
          </>
        }
      >
        <dl className="totals">
          <div>
            <dt>Açıq sövdələşmə</dt>
            <dd>
              <Count value={sum(openDeals(data.deals))} format={shortMoney} />
            </dd>
          </div>
          <div>
            <dt>Gözlənilən gəlir</dt>
            <dd>
              <Count value={forecast(data.deals)} format={shortMoney} />
            </dd>
          </div>
        </dl>
      </Head>

      <div className="stages" role="group" aria-label="Mərhələlər">
        {STAGES.map((item, index) => {
          const Icon = STAGE_ICONS[item.id];
          const deals = inStage(data.deals, item.id);
          return (
            <button key={item.id} type="button" className="stage rise" style={at(index + 1)} data-stage={item.id} aria-pressed={item.id === stage} onClick={() => setStage(item.id)}>
              <span>
                <Icon aria-hidden="true" />
                <b>{deals.length}</b>
              </span>
              <strong>{item.name}</strong>
              <small>{shortMoney(sum(deals))}</small>
            </button>
          );
        })}
      </div>

      <section className="card revenue rise" style={at(5)} aria-labelledby="revenue-title">
        <header>
          <div>
            <h2 id="revenue-title">Qazanılan gəlir</h2>
            <p>
              <strong>
                <Count value={sum(inStage(data.deals, 'won').filter((deal) => Number(deal.date.slice(5, 7)) > 12 - span))} format={money} delay={350} />
              </strong>{' '}
              son {span} ayda
            </p>
          </div>
          <Segments
            label="Qrafikin müddəti"
            value={span}
            onChange={setSpan}
            options={[
              { value: 6, label: '6 ay' },
              { value: 12, label: '12 ay' },
            ]}
          />
        </header>
        <LineChart points={points} title="Aylar üzrə qazanılan gəlir" />
      </section>

      <section className="card sources rise" style={at(7)} aria-labelledby="sources-title">
        <header>
          <div>
            <h2 id="sources-title">Müştəri haradan gəlir</h2>
            <p>Üzərinə gələndə uğur faizi görünür</p>
          </div>
        </header>
        <Bars
          tone="blue"
          rows={openBySource(data.deals).map((row) => ({ label: row.source, size: row.value, value: shortMoney(row.value), more: `${Math.round(row.rate * 100)}% uğurlu` }))}
        />
      </section>

      <section className="card list rise" style={at(9)} aria-labelledby="list-title">
        <header>
          <h2 id="list-title">
            {chosen.name} <span className="pill">{list.length}</span>
          </h2>
          <div className="tools">
            <button type="button" className="soft" aria-expanded={filtering} onClick={() => setFiltering((now) => !now)}>
              <ListFilter aria-hidden="true" /> <span>Süzgəc</span>
            </button>
            <button type="button" className="soft" onClick={share}>
              <Share2 aria-hidden="true" /> <span>Paylaş</span>
            </button>
            <button type="button" className="primary" onClick={() => edit('new')}>
              <Plus aria-hidden="true" /> <span>Yeni</span>
            </button>
          </div>
        </header>
        {filtering && (
          <div className="chips" role="group" aria-label="Xidmət üzrə süzgəc">
            {[{ id: 'all' as const, name: 'Hamısı' }, ...SERVICES].map((item) => (
              <button key={item.id} type="button" aria-pressed={service === item.id} onClick={() => setService(item.id)}>
                {item.name}
              </button>
            ))}
          </div>
        )}
        {list.length === 0 ? (
          <p className="empty">
            {service === 'all' ? 'Bu mərhələdə sövdələşmə yoxdur.' : 'Bu xidmət üzrə sövdələşmə tapılmadı.'}{' '}
            <button type="button" onClick={() => (service === 'all' ? edit('new') : setService('all'))}>
              {service === 'all' ? 'Yenisini əlavə et' : 'Süzgəci sil'}
            </button>
          </p>
        ) : (
          <ul className="deal-rows" key={stage}>
            {list.map((deal, index) => {
              const Icon = SERVICE_ICONS[deal.service];
              const person = CONTACTS.findIndex((contact) => contact.company === deal.company);
              return (
                <li key={deal.id} className="rise" style={at(Math.min(index, 8))}>
                  <button type="button" onClick={() => edit(deal)}>
                    <i className="tile" data-service={deal.service} aria-hidden="true">
                      <Icon />
                    </i>
                    <span>
                      <strong>{deal.title}</strong>
                      <small>{companyName(deal.company)}</small>
                    </span>
                    <Avatar small text={initials(CONTACTS[person]?.name ?? '')} tone={person} />
                    <time dateTime={deal.date}>{shortDate(deal.date)}</time>
                    <b>{money(deal.value)}</b>
                    <ArrowRight aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <button type="button" className="text-link" onClick={() => go('sovdelesmeler')}>
          Bütün sövdələşmələr <ArrowRight aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
