import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Archive, ArchiveRestore, ArrowLeft, Send } from 'lucide-react';
import { CONTACTS } from '../data/crm';
import { companyName, initials } from '../data/select';
import { at, Avatar, Head, Segments } from '../components/ui';
import { useStore } from '../state/store';

type Box = 'all' | 'unread' | 'archived';
const tone = (name: string) => CONTACTS.findIndex((contact) => contact.name === name);

export function Messages() {
  const { data, dispatch, say } = useStore();
  const [box, setBox] = useState<Box>('all');
  const [open, setOpen] = useState(data.threads[0]?.id ?? 0);
  /** On a phone the list and the conversation take turns. */
  const [reading, setReading] = useState(false);
  const [text, setText] = useState('');
  const talk = useRef<HTMLOListElement>(null);

  const list = data.threads.filter((thread) => (box === 'archived' ? thread.archived : !thread.archived && (box === 'all' || thread.unread || thread.id === open)));
  const thread = list.find((item) => item.id === open) ?? list[0];
  const unread = data.threads.filter((item) => item.unread && !item.archived).length;

  useEffect(() => {
    const element = talk.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [thread?.id, thread?.messages.length]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!thread || !text.trim()) return;
    dispatch({ type: 'reply', id: thread.id, text: text.trim(), at: new Date().toLocaleTimeString('az', { hour: '2-digit', minute: '2-digit' }) });
    setText('');
  };

  return (
    <>
      <Head title="Gələnlər" note={`${unread} oxunmamış · ${data.threads.filter((item) => !item.archived).length} yazışma`} />
      <div className="card mail rise" style={at(1)} data-reading={reading || undefined}>
        <div className="mail-list">
          <Segments
            label="Yazışmalar"
            value={box}
            onChange={setBox}
            options={[
              { value: 'all', label: 'Hamısı' },
              { value: 'unread', label: `Yeni ${unread}` },
              { value: 'archived', label: 'Arxiv' },
            ]}
          />
          <ul>
            {list.map((item, index) => (
              <li key={item.id} className="rise" style={at(index + 2)}>
                <button
                  type="button"
                  aria-current={item.id === thread?.id || undefined}
                  data-unread={item.unread || undefined}
                  onClick={() => {
                    setOpen(item.id);
                    setReading(true);
                    dispatch({ type: 'openThread', id: item.id });
                  }}
                >
                  <Avatar small text={initials(item.from)} tone={tone(item.from)} />
                  <span>
                    <strong>{item.from}</strong>
                    <small>{item.when}</small>
                    <b>
                      {item.subject}
                      {item.unread && <span className="sr-only">, oxunmayıb</span>}
                    </b>
                    <em>{item.messages.at(-1)?.text}</em>
                  </span>
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="empty">{box === 'archived' ? 'Arxiv boşdur. Bitmiş yazışmaları bura göndərin.' : 'Yeni mesaj yoxdur.'}</li>}
          </ul>
        </div>
        {thread ? (
          <div className="talk">
            <header>
              <button type="button" className="icon-button back" aria-label="Siyahıya qayıt" onClick={() => setReading(false)}>
                <ArrowLeft aria-hidden="true" />
              </button>
              <Avatar small text={initials(thread.from)} tone={tone(thread.from)} />
              <div>
                <h2>{thread.subject}</h2>
                <small>
                  {thread.from}, {companyName(thread.company)}
                </small>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label={thread.archived ? 'Arxivdən çıxar' : 'Arxivə göndər'}
                onClick={() => {
                  dispatch({ type: 'archiveThread', id: thread.id });
                  setReading(false);
                  say(thread.archived ? 'Arxivdən çıxarıldı' : 'Arxivə göndərildi');
                }}
              >
                {thread.archived ? <ArchiveRestore aria-hidden="true" /> : <Archive aria-hidden="true" />}
              </button>
            </header>
            <ol ref={talk} key={thread.id} tabIndex={0} aria-label="Yazışma">
              {thread.messages.map((message, index) => (
                <li key={index} data-mine={message.mine || undefined} className="rise" style={at(index + 2)}>
                  <p>{message.text}</p>
                  <small>
                    {message.mine ? 'Siz' : thread.from.split(' ')[0]} · {message.at}
                  </small>
                </li>
              ))}
            </ol>
            <form onSubmit={send}>
              <input aria-label={`${thread.from} üçün cavab`} value={text} placeholder={`Cavab: ${thread.from.split(' ')[0]}`} onChange={(event) => setText(event.target.value)} />
              <button type="submit" className="icon-button send" aria-label="Göndər" disabled={!text.trim()}>
                <Send aria-hidden="true" />
              </button>
            </form>
          </div>
        ) : (
          <p className="talk empty">Yazışma seçin.</p>
        )}
      </div>
    </>
  );
}
