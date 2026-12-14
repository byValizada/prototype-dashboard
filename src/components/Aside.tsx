import { FilePenLine, FileX2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { byService, companyName, money, shortMoney, sum, wonWithin } from '../data/select';
import { useStore, type Period } from '../state/store';
import { Gauge } from './charts';
import { at, Count } from './ui';

const PERIODS: Period[] = [30, 90, 365];

export function TargetCard() {
  const { data, dispatch, setTargetOpen } = useStore();
  const won = wonWithin(data.deals, data.period);
  const total = sum(won);
  const parts = byService(won);
  const left = data.target - total;
  const next = PERIODS[(PERIODS.indexOf(data.period) + 1) % PERIODS.length]!;
  return (
    <section className="target" aria-labelledby="target-title">
      <header>
        <h2 id="target-title">Gəlir hədəfi</h2>
        <button type="button" className="pill" aria-label={`Müddət ${data.period} gün. ${next} günə keç`} onClick={() => dispatch({ type: 'set', patch: { period: next } })}>
          {data.period} gün
        </button>
      </header>
      <div className="gauge-box rise" style={at(2)}>
        <Gauge parts={parts} target={data.target} />
        <div>
          <strong>
            <Count value={total} format={money} delay={300} />
          </strong>
          <small>hədəf {money(data.target)}</small>
          <small>
            {Math.round((total / data.target) * 100)}% hazırdır · {left > 0 ? `${money(left)} qalıb` : 'hədəf keçildi'}
          </small>
        </div>
      </div>
      <ul className="legend">
        {parts.map((part, index) => (
          <li key={part.id} className="rise" style={at(index + 5)}>
            <i data-service={part.id} aria-hidden="true" />
            <span>{part.name}</span>
            <b>
              <Count value={part.value} format={money} delay={500 + index * 70} />
            </b>
          </li>
        ))}
      </ul>
      <button type="button" className="primary wide" onClick={() => setTargetOpen(true)}>
        Hədəfi dəyiş
      </button>
    </section>
  );
}

export function SignatureCard() {
  const { data, dispatch, say } = useStore();
  return (
    <section className="signatures" aria-labelledby="signatures-title">
      <header>
        <h2 id="signatures-title">İmzalar</h2>
        <span className="pill">{data.signatures.filter((item) => item.signed < item.total).length} gözləyir</span>
      </header>
      <ul>
        {data.signatures.map((item, index) => (
          <li key={item.id} className="rise" data-failed={item.failed || undefined} style={{ ...at(index + 10), '--part': item.failed ? 1 : item.signed / item.total } as CSSProperties}>
            <i aria-hidden="true">{item.failed ? <FileX2 /> : <FilePenLine />}</i>
            <span>
              <strong>{item.title}</strong>
              <small>
                {companyName(item.company)} · {item.sent}
              </small>
            </span>
            <span>
              <small>{item.failed ? 'Çatmadı' : `${item.signed}/${item.total} imza`}</small>
              <button
                type="button"
                className="mini"
                disabled={item.reminded}
                aria-label={`${item.title}: ${item.reminded ? 'göndərildi' : item.failed ? 'yenidən göndər' : 'xatırlat'}`}
                onClick={() => {
                  dispatch({ type: 'remind', id: item.id });
                  say(item.failed ? `${item.title} yenidən göndərildi` : `${companyName(item.company)} üçün xatırlatma göndərildi`);
                }}
              >
                {item.reminded ? 'Göndərildi' : item.failed ? 'Təkrar' : 'Xatırlat'}
              </button>
            </span>
            <em aria-hidden="true" />
          </li>
        ))}
      </ul>
    </section>
  );
}

export const sliderNote = (target: number, total: number) => `${Math.round((total / target) * 100)}% hazır olacaq (${shortMoney(total)})`;
