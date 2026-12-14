import { useState, type FormEvent } from 'react';
import { Check, Flag, Plus } from 'lucide-react';
import { TODAY, type Task } from '../data/crm';
import { dayDistance, dayLabel, openDeals, toDay } from '../data/select';
import { Ring } from '../components/charts';
import { at, Head } from '../components/ui';
import { useStore } from '../state/store';

const PRIORITY = { high: 'Vacib', medium: 'Orta', low: 'Sakit' } as const;
const inDays = (days: number) => toDay(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + days));

export function Tasks() {
  const { data, dispatch, say } = useStore();
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(0);
  const [about, setAbout] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');

  const due = data.tasks.filter((task) => dayDistance(task.date) <= 0);
  const done = due.filter((task) => task.done).length;
  const groups = [
    { name: 'Gecikib', late: true, tasks: data.tasks.filter((task) => dayDistance(task.date) < 0).sort((a, b) => a.date.localeCompare(b.date)) },
    { name: 'Bu gün', late: false, tasks: data.tasks.filter((task) => dayDistance(task.date) === 0) },
    { name: 'Qarşıda', late: false, tasks: data.tasks.filter((task) => dayDistance(task.date) > 0).sort((a, b) => a.date.localeCompare(b.date)) },
  ];

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    dispatch({ type: 'addTask', task: { title: title.trim(), about, date: inDays(day), priority } });
    setTitle('');
    say('Tapşırıq əlavə olundu');
  };

  let order = 2;
  return (
    <>
      <Head title="Tapşırıqlar" note={groups.map((group) => `${group.tasks.filter((task) => !task.done).length} ${group.name.toLocaleLowerCase('az')}`).join(' · ')}>
        <div className="progress">
          <Ring part={due.length ? done / due.length : 1} />
          <p>
            <strong>
              {done} / {due.length}
            </strong>
            <small>bu günə hazırdır</small>
          </p>
        </div>
      </Head>
      <form className="task-form card rise" style={at(1)} onSubmit={add}>
        <label>
          <Plus aria-hidden="true" />
          <span className="sr-only">Yeni tapşırıq</span>
          <input value={title} placeholder="Yeni tapşırıq, məsələn, eskizi göndər" onChange={(event) => setTitle(event.target.value)} />
        </label>
        <select aria-label="Nə vaxt" value={day} onChange={(event) => setDay(Number(event.target.value))}>
          <option value={0}>Bu gün</option>
          <option value={1}>Sabah</option>
          <option value={7}>Bir həftəyə</option>
        </select>
        <select aria-label="Sövdələşmə" value={about} onChange={(event) => setAbout(event.target.value)}>
          <option value="">Sövdələşməsiz</option>
          {openDeals(data.deals).map((deal) => (
            <option key={deal.id}>{deal.title}</option>
          ))}
        </select>
        <select aria-label="Vaciblik" value={priority} onChange={(event) => setPriority(event.target.value as Task['priority'])}>
          {Object.entries(PRIORITY).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <button type="submit" className="primary" disabled={!title.trim()}>
          Əlavə et
        </button>
      </form>
      {groups.map(
        (group) =>
          group.tasks.length > 0 && (
            <section key={group.name} className="task-group" data-late={group.late || undefined}>
              <h2 className="rise" style={at(order++)}>
                {group.name} <span className="pill">{group.tasks.length}</span>
              </h2>
              <ul>
                {group.tasks.map((task) => (
                  <li key={task.id} className="rise" style={at(order++)} data-done={task.done || undefined}>
                    <label>
                      <input type="checkbox" checked={task.done} onChange={() => dispatch({ type: 'toggleTask', id: task.id })} />
                      <i aria-hidden="true">
                        <Check />
                      </i>
                      <span>{task.title}</span>
                    </label>
                    {task.about && <small className="pill">{task.about}</small>}
                    <span className="when" data-priority={task.priority}>
                      <Flag aria-hidden="true" />
                      <span className="sr-only">{PRIORITY[task.priority]}, </span>
                      {dayLabel(task.date)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}
    </>
  );
}
