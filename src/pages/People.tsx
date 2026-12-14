import { useState } from 'react';
import { Phone, Search } from 'lucide-react';
import { COMPANIES, CONTACTS } from '../data/crm';
import { companyName, initials, inStage, money, openDeals, sum } from '../data/select';
import { at, Avatar, Head } from '../components/ui';
import { useStore } from '../state/store';

const plain = (text: string) => text.toLocaleLowerCase('az');

function SearchBox({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return (
    <label className="search">
      <Search aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <input type="search" value={value} placeholder="Axtar" onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function Contacts() {
  const { data } = useStore();
  const [query, setQuery] = useState('');
  const list = CONTACTS.filter((contact) => plain(`${contact.name} ${contact.role} ${companyName(contact.company)}`).includes(plain(query.trim())));
  return (
    <>
      <Head title="Əlaqələr" note={`${CONTACTS.length} nəfər, ${COMPANIES.length} şirkət`}>
        <SearchBox value={query} onChange={setQuery} label="Ad və ya şirkət axtar" />
      </Head>
      <ul className="card people rise" style={at(2)}>
        {list.map((contact, index) => (
          <li key={contact.name} className="rise" style={at(index + 2)}>
            <Avatar text={initials(contact.name)} tone={CONTACTS.indexOf(contact)} />
            <span>
              <strong>{contact.name}</strong>
              <small>
                {contact.role}, {companyName(contact.company)}
              </small>
            </span>
            <span className="phone">
              <Phone aria-hidden="true" /> {contact.phone}
            </span>
            <small>{contact.last}</small>
            <b>{money(sum(inStage(data.deals, 'won').filter((deal) => deal.company === contact.company)))}</b>
          </li>
        ))}
        {list.length === 0 && (
          <li className="empty">
            "{query}" tapılmadı.{' '}
            <button type="button" onClick={() => setQuery('')}>
              Axtarışı sil
            </button>
          </li>
        )}
      </ul>
    </>
  );
}

export function Companies() {
  const { data } = useStore();
  const rows = COMPANIES.map((company) => {
    const deals = data.deals.filter((deal) => deal.company === company.id);
    return { ...company, won: sum(inStage(deals, 'won')), open: openDeals(deals).length };
  }).sort((a, b) => b.won - a.won);
  const [first, ...rest] = rows;
  const top = first!.won || 1;
  return (
    <>
      <Head title="Şirkətlər" note={`${rows.length} müştəri, ən çox gəlir gətirən birinci`} />
      <div className="companies">
        <article className="card lead rise" style={at(1)}>
          <Avatar text={initials(first!.name)} tone={COMPANIES.findIndex((company) => company.id === first!.id)} />
          <div>
            <h2>{first!.name}</h2>
            <p>
              {first!.field}, {first!.city}
            </p>
          </div>
          <dl>
            <div>
              <dt>Bu il qazanılıb</dt>
              <dd>{money(first!.won)}</dd>
            </div>
            <div>
              <dt>Açıq sövdələşmə</dt>
              <dd>{first!.open}</dd>
            </div>
          </dl>
        </article>
        {rest.map((company, index) => (
          <article key={company.id} className="card rise" style={at(index + 2)}>
            <Avatar small text={initials(company.name)} tone={COMPANIES.findIndex((item) => item.id === company.id)} />
            <div>
              <h2>{company.name}</h2>
              <p>
                {company.field}, {company.city}
              </p>
            </div>
            <b>{money(company.won)}</b>
            <i className="meter" aria-hidden="true">
              <i style={{ inlineSize: `${(company.won / top) * 100}%` }} />
            </i>
            <small>{company.open} açıq sövdələşmə</small>
          </article>
        ))}
      </div>
    </>
  );
}
