import { MONTHS } from '../data/crm';
import { forecast, funnel, inStage, money, openBySource, openDeals, sum, wonByMonth } from '../data/select';
import { Bars, ColumnChart } from '../components/charts';
import { at, Count, Head } from '../components/ui';
import { useStore } from '../state/store';

export function Reports() {
  const { data } = useStore();
  const won = inStage(data.deals, 'won');
  const lost = inStage(data.deals, 'lost');
  const timed = won.filter((deal) => deal.days !== undefined);
  const months = wonByMonth(data.deals);
  const best = months.indexOf(Math.max(...months));
  const steps = funnel(data.deals);
  const share = Math.round((won.length / Math.max(1, won.length + lost.length)) * 100);

  const tiles = [
    { name: 'Uğur faizi', value: share, format: (value: number) => `${Math.round(value)}%`, note: `${won.length} qazanılıb, ${lost.length} itirilib` },
    { name: 'Orta sövdələşmə', value: sum(won) / Math.max(1, won.length), format: money, note: 'qazanılanlar üzrə' },
    { name: 'Orta müddət', value: timed.reduce((all, deal) => all + (deal.days ?? 0), 0) / Math.max(1, timed.length), format: (value: number) => `${Math.round(value)} gün`, note: 'ilk yazışmadan imzaya' },
    { name: 'Gözlənilən gəlir', value: forecast(data.deals), format: money, note: `${money(sum(openDeals(data.deals)))} açıqdan` },
  ];

  return (
    <>
      <Head title="Hesabatlar" note={`Son 12 ayda ${money(sum(won))} qazanılıb`} />
      <dl className="tiles">
        {tiles.map((tile, index) => (
          <div key={tile.name} className="card rise" style={at(index + 1)}>
            <dt>{tile.name}</dt>
            <dd>
              <Count value={tile.value} format={tile.format} delay={index * 80} />
            </dd>
            <dd>{tile.note}</dd>
          </div>
        ))}
      </dl>
      <section className="card months rise" style={at(4)}>
        <header>
          <div>
            <h2>Aylar üzrə gəlir</h2>
            <p>
              Ən yaxşı ay: {MONTHS[best]!.toLocaleLowerCase('az')}, {money(months[best]!)}
            </p>
          </div>
        </header>
        <ColumnChart title="Aylar üzrə gəlir" points={months.map((value, index) => ({ label: MONTHS[index]!, value }))} />
      </section>
      <div className="split">
        <section className="card rise" style={at(7)}>
          <header>
            <div>
              <h2>Mərhələ keçidi</h2>
              <p>Neçə sövdələşmə hər mərhələyə çatıb</p>
            </div>
          </header>
          <Bars
            tone="green"
            rows={steps.map((step, index) => ({
              label: step.name,
              size: step.count,
              value: String(step.count),
              ...(index ? { more: `${Math.round((step.count / Math.max(1, steps[index - 1]!.count)) * 100)}% keçib` } : {}),
            }))}
          />
        </section>
        <section className="card rise" style={at(8)}>
          <header>
            <div>
              <h2>Mənbə üzrə uğur</h2>
              <p>Bağlanan sövdələşmələrdən</p>
            </div>
          </header>
          <Bars
            tone="green"
            rows={openBySource(data.deals)
              .sort((a, b) => b.rate - a.rate)
              .map((row) => ({ label: row.source, size: row.rate, value: `${Math.round(row.rate * 100)}%`, more: `${row.won} / ${row.closed}` }))}
          />
        </section>
      </div>
    </>
  );
}
