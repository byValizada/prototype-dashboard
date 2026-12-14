import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EVENTS, MONTHS_LONG, TODAY } from '../data/crm';
import { dayDistance, longDate, parseDay, toDay } from '../data/select';
import { at, Head } from '../components/ui';

const NAMES = ['B.e.', 'Ç.a.', 'Ç.', 'C.a.', 'C.', 'Ş.', 'B.'];

export function Calendar() {
  const [month, setMonth] = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
  const [picked, setPicked] = useState(toDay(TODAY));
  const offset = (month.getDay() + 6) % 7;
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const weeks = Math.ceil((offset + length) / 7);
  const days = Array.from({ length: weeks * 7 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - offset + 1));
  const chosen = EVENTS.filter((event) => event.date === picked).sort((a, b) => a.time.localeCompare(b.time));
  const next = EVENTS.filter((event) => event.date > picked).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 3);
  const turn = (step: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));

  return (
    <>
      <Head title="Təqvim" note={`${EVENTS.filter((event) => dayDistance(event.date) >= 0).length} görüş qarşıda`}>
        <div className="turn">
          <button type="button" className="icon-button" aria-label="Əvvəlki ay" onClick={() => turn(-1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <strong aria-live="polite">
            {MONTHS_LONG[month.getMonth()]} {month.getFullYear()}
          </strong>
          <button type="button" className="icon-button" aria-label="Növbəti ay" onClick={() => turn(1)}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </Head>
      <div className="calendar">
        <div className="card month rise" style={at(1)}>
          {NAMES.map((name) => (
            <span key={name}>{name}</span>
          ))}
          {days.map((day) => {
            const id = toDay(day);
            const events = EVENTS.filter((event) => event.date === id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={id === picked}
                aria-label={`${longDate(day)}${events.length ? `, ${events.length} görüş` : ''}`}
                data-other={day.getMonth() !== month.getMonth() || undefined}
                data-today={id === toDay(TODAY) || undefined}
                onClick={() => setPicked(id)}
              >
                <b>{day.getDate()}</b>
                {events.slice(0, 2).map((event) => (
                  <small key={event.title}>{event.title}</small>
                ))}
              </button>
            );
          })}
        </div>
        <section className="card agenda rise" style={at(3)} aria-live="polite">
          <h2>{longDate(parseDay(picked))}</h2>
          {chosen.length ? (
            <ul>
              {chosen.map((event) => (
                <li key={event.title}>
                  <b>{event.time}</b>
                  <span>
                    <strong>{event.title}</strong>
                    <small>{event.place}</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Həmin gün görüş yoxdur.</p>
          )}
          {next.length > 0 && (
            <>
              <h3>Sonra</h3>
              <ul>
                {next.map((event) => (
                  <li key={event.date + event.title}>
                    <b>{parseDay(event.date).getDate()}</b>
                    <span>
                      <strong>{event.title}</strong>
                      <small>
                        {event.time}, {event.place}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </>
  );
}
