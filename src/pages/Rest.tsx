import { ChevronDown, RotateCcw } from 'lucide-react';
import { SignatureCard, TargetCard } from '../components/Aside';
import { at, Head } from '../components/ui';
import { useStore } from '../state/store';

/** The right-hand column as a page of its own, for screens where it has no room beside the rest. */
export function Goal() {
  return (
    <div className="goal">
      <h1 className="sr-only">Hədəf və imzalar</h1>
      <div className="card">
        <TargetCard />
      </div>
      <div className="card">
        <SignatureCard />
      </div>
    </div>
  );
}

function Switch({ name, note, on, onChange, index }: { name: string; note: string; on: boolean; onChange: (on: boolean) => void; index: number }) {
  return (
    <label className="switch rise" style={at(index)}>
      <span>
        <strong>{name}</strong>
        <small>{note}</small>
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(event) => onChange(event.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}

export function Preferences() {
  const { data, dispatch, say } = useStore();
  return (
    <>
      <Head title="Ayarlar" note="Dəyişiklik dərhal görünür və bu brauzerdə qalır" />
      <div className="card settings rise" style={at(1)}>
        <label className="field rise" style={at(2)}>
          <span>Adınız</span>
          <input value={data.name} maxLength={24} autoComplete="given-name" onChange={(event) => dispatch({ type: 'set', patch: { name: event.target.value } })} />
        </label>
        <Switch index={3} name="Əyilmiş panellər" note="Yan panellər sizə tərəf dönür" on={data.tilt} onChange={(tilt) => dispatch({ type: 'set', patch: { tilt } })} />
        <Switch index={4} name="Hərəkət" note="Bölmələr dumandan çıxaraq açılır" on={data.motion} onChange={(motion) => dispatch({ type: 'set', patch: { motion } })} />
        <Switch index={5} name="Gecə otağı" note="Otağın işığı azalır" on={data.night} onChange={(night) => dispatch({ type: 'set', patch: { night } })} />
        <button
          type="button"
          className="soft rise"
          style={at(6)}
          onClick={() => {
            dispatch({ type: 'reset' });
            say('Nümunə məlumatlar bərpa olundu');
          }}
        >
          <RotateCcw aria-hidden="true" /> Nümunə məlumatları bərpa et
        </button>
      </div>
    </>
  );
}

const ANSWERS = [
  ['Bu panel nədir?', 'Kiçik bir veb studiyanın müştərilərini, sövdələşmələrini və tapşırıqlarını göstərən prototipdir. Şirkətlər, adlar və rəqəmlər nümunədir.'],
  ['Dəyişdiklərim harada qalır?', 'Yalnız bu brauzerdə. Heç yerə göndərilmir. Ayarlarda nümunə məlumatları geri qaytara bilərsiniz.'],
  ['Sövdələşməni necə irəli aparım?', 'Sövdələşmələr bölməsində kartı başqa sütuna çəkin. Telefonda kartı açıb mərhələni seçin.'],
  ['Hədəf necə hesablanır?', 'Seçilən müddətdə qazanılan sövdələşmələrin cəmi hədəfə bölünür. Müddəti dəyişmək üçün gün sayına toxunun.'],
] as const;

export function Support() {
  return (
    <>
      <Head title="Dəstək" note="Tez-tez verilən suallar" />
      <div className="answers">
        {ANSWERS.map(([question, answer], index) => (
          <details key={question} className="card rise" style={at(index + 1)} open={index === 0}>
            <summary>
              {question} <ChevronDown aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </>
  );
}
