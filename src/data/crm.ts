/**
 * Demo records. Companies, people and sums are invented; every figure on the page is worked out from
 * these lists, so changing a row here changes the totals, the charts and the reports with it.
 */

/** The page lives on one fixed day, so "today" and the twelve month window always match the records. */
export const TODAY = new Date(2026, 11, 14);

export const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'İyn', 'İyl', 'Avq', 'Sen', 'Okt', 'Noy', 'Dek'] as const;
export const MONTHS_LONG = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'] as const;
export const WEEKDAYS = ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə'] as const;

export type StageId = 'lead' | 'qualified' | 'meeting' | 'proposal' | 'negotiation' | 'won' | 'lost';

export interface Stage {
  id: StageId;
  name: string;
  /** Share of deals in this stage that usually end well; used for the weighted forecast. */
  chance: number;
}

export const STAGES: Stage[] = [
  { id: 'lead', name: 'Müraciət', chance: 0.1 },
  { id: 'qualified', name: 'Uyğun', chance: 0.25 },
  { id: 'meeting', name: 'Görüş', chance: 0.4 },
  { id: 'proposal', name: 'Təklif', chance: 0.6 },
  { id: 'negotiation', name: 'Danışıq', chance: 0.8 },
  { id: 'won', name: 'Qazanılıb', chance: 1 },
  { id: 'lost', name: 'İtirilib', chance: 0 },
];

export const OPEN_STAGES: StageId[] = ['lead', 'qualified', 'meeting', 'proposal', 'negotiation'];

export type ServiceId = 'site' | 'shop' | 'app' | 'brand' | 'care';

export const SERVICES: { id: ServiceId; name: string }[] = [
  { id: 'site', name: 'Veb-sayt' },
  { id: 'shop', name: 'Onlayn mağaza' },
  { id: 'app', name: 'Mobil tətbiq' },
  { id: 'brand', name: 'Brendinq' },
  { id: 'care', name: 'Texniki dəstək' },
];

export const SOURCES = ['Instagram', 'Tövsiyə', 'Daimi müştəri', 'Veb-sayt', 'LinkedIn'] as const;
export type Source = (typeof SOURCES)[number];

export interface Company {
  id: string;
  name: string;
  field: string;
  city: string;
}

export const COMPANIES: Company[] = [
  { id: 'nergiz', name: 'Nərgiz Klinika', field: 'Tibb', city: 'Bakı' },
  { id: 'sahil', name: 'Sahil Süfrəsi', field: 'Restoran', city: 'Bakı' },
  { id: 'qala', name: 'Qala Otel', field: 'Turizm', city: 'Şəki' },
  { id: 'cinar', name: 'Çinar Kursları', field: 'Təhsil', city: 'Gəncə' },
  { id: 'lale', name: 'Lalə Butik', field: 'Geyim', city: 'Bakı' },
  { id: 'yol', name: 'Açıq Yol Karqo', field: 'Logistika', city: 'Sumqayıt' },
  { id: 'zirve', name: 'Zirvə Fitnes', field: 'İdman', city: 'Bakı' },
  { id: 'evim', name: 'Evim Mebel', field: 'Mebel', city: 'Bakı' },
  { id: 'dadli', name: 'Dadlı Fırın', field: 'Qida', city: 'Lənkəran' },
  { id: 'memar', name: 'Memar Büro', field: 'Memarlıq', city: 'Bakı' },
];

export interface Contact {
  name: string;
  role: string;
  company: string;
  phone: string;
  last: string;
}

export const CONTACTS: Contact[] = [
  { name: 'Aysel Məmmədova', role: 'Baş həkim', company: 'nergiz', phone: '050 000 11 01', last: 'Bu gün' },
  { name: 'Rəşad Quliyev', role: 'Sahibkar', company: 'sahil', phone: '055 000 11 02', last: 'Bu gün' },
  { name: 'Nigar Əliyeva', role: 'Marketinq rəhbəri', company: 'qala', phone: '070 000 11 03', last: 'Dünən' },
  { name: 'Elvin Hüseynov', role: 'Direktor', company: 'cinar', phone: '051 000 11 04', last: 'Dünən' },
  { name: 'Günel Abbasova', role: 'Sahibkar', company: 'lale', phone: '050 000 11 05', last: '2 gün əvvəl' },
  { name: 'Kamran Süleymanov', role: 'Əməliyyat rəhbəri', company: 'yol', phone: '077 000 11 06', last: '3 gün əvvəl' },
  { name: 'Orxan İsmayılov', role: 'Menecer', company: 'zirve', phone: '055 000 11 07', last: '4 gün əvvəl' },
  { name: 'Səbinə Rzayeva', role: 'Satış rəhbəri', company: 'evim', phone: '070 000 11 08', last: '5 gün əvvəl' },
  { name: 'Tofiq Nəbiyev', role: 'Sahibkar', company: 'dadli', phone: '050 000 11 09', last: '1 həftə əvvəl' },
  { name: 'Leyla Kərimli', role: 'Memar', company: 'memar', phone: '051 000 11 10', last: '1 həftə əvvəl' },
];

export interface Deal {
  id: number;
  title: string;
  company: string;
  value: number;
  stage: StageId;
  service: ServiceId;
  source: Source;
  /** Expected closing day for open deals, closing day for the rest. */
  date: string;
  /** Days from the first message to the signature; won deals only. */
  days?: number;
}

type Row = [title: string, company: string, value: number, stage: StageId, service: ServiceId, source: Source, date: string, days?: number];

const ROWS: Row[] = [
  ['Filial səhifələri', 'nergiz', 1900, 'lead', 'site', 'Instagram', '2027-01-18'],
  ['Çatdırılma tətbiqi', 'yol', 14500, 'lead', 'app', 'LinkedIn', '2027-02-10'],
  ['Menyu saytı', 'dadli', 1400, 'lead', 'site', 'Instagram', '2027-01-12'],
  ['Loqo və ad', 'zirve', 1800, 'lead', 'brand', 'Tövsiyə', '2027-01-20'],
  ['Onlayn mağaza', 'evim', 7800, 'qualified', 'shop', 'Veb-sayt', '2027-01-15'],
  ['Üzvlük kabineti', 'zirve', 6200, 'qualified', 'site', 'Tövsiyə', '2027-01-22'],
  ['İllik dəstək', 'memar', 2400, 'qualified', 'care', 'Daimi müştəri', '2026-12-30'],
  ['Portfolio saytı', 'memar', 3600, 'meeting', 'site', 'Daimi müştəri', '2026-12-29'],
  ['Dərs cədvəli tətbiqi', 'cinar', 11800, 'meeting', 'app', 'Instagram', '2027-01-25'],
  ['Qablaşdırma dizaynı', 'dadli', 2100, 'meeting', 'brand', 'Instagram', '2026-12-28'],
  ['Otaq bron saytı', 'qala', 8600, 'proposal', 'site', 'Tövsiyə', '2026-12-23'],
  ['Yeni kolleksiya mağazası', 'lale', 6900, 'proposal', 'shop', 'Instagram', '2026-12-25'],
  ['Onlayn növbə', 'nergiz', 9400, 'proposal', 'app', 'Daimi müştəri', '2026-12-28'],
  ['Masa sifarişi saytı', 'sahil', 3200, 'proposal', 'site', 'Instagram', '2026-12-30'],
  ['Müştəri kabineti', 'yol', 8200, 'negotiation', 'site', 'LinkedIn', '2026-12-18'],
  ['Brend kitabı', 'qala', 2900, 'negotiation', 'brand', 'Tövsiyə', '2026-12-19'],
  ['Mebel kataloqu', 'evim', 4700, 'negotiation', 'shop', 'Veb-sayt', '2026-12-21'],

  ['Kurs saytı', 'cinar', 2800, 'won', 'site', 'Instagram', '2026-01-19', 24],
  ['Loqo', 'dadli', 900, 'won', 'brand', 'Tövsiyə', '2026-01-27', 12],
  ['Klinika saytı', 'nergiz', 5400, 'won', 'site', 'Tövsiyə', '2026-02-11', 31],
  ['Vitrin mağazası', 'lale', 4800, 'won', 'shop', 'Instagram', '2026-02-24', 28],
  ['Saytın dəstəyi', 'nergiz', 1200, 'won', 'care', 'Daimi müştəri', '2026-03-05', 9],
  ['Otel saytı', 'qala', 3900, 'won', 'site', 'Tövsiyə', '2026-03-20', 35],
  ['Sosial şəbəkə dizaynı', 'zirve', 1500, 'won', 'brand', 'Instagram', '2026-04-08', 14],
  ['Yük izləmə səhifəsi', 'yol', 3100, 'won', 'site', 'LinkedIn', '2026-04-22', 40],
  ['Restoran saytı', 'sahil', 2600, 'won', 'site', 'Instagram', '2026-05-12', 19],
  ['Mağaza yenilənməsi', 'lale', 3700, 'won', 'shop', 'Daimi müştəri', '2026-05-15', 16],
  ['Dizayn sistemi', 'memar', 2200, 'won', 'brand', 'Tövsiyə', '2026-05-28', 26],
  ['Fitnes saytı', 'zirve', 3300, 'won', 'site', 'Daimi müştəri', '2026-06-16', 22],
  ['Yay dəstəyi', 'qala', 1100, 'won', 'care', 'Daimi müştəri', '2026-06-25', 7],
  ['Abituriyent səhifəsi', 'cinar', 2400, 'won', 'site', 'Daimi müştəri', '2026-07-09', 15],
  ['Mebel dizaynı', 'evim', 1900, 'won', 'brand', 'Veb-sayt', '2026-07-21', 21],
  ['Kuryer tətbiqi', 'yol', 12400, 'won', 'app', 'LinkedIn', '2026-08-13', 58],
  ['Tədris platforması', 'cinar', 6800, 'won', 'site', 'Tövsiyə', '2026-08-26', 44],
  ['Memarlıq saytı', 'memar', 3400, 'won', 'site', 'Tövsiyə', '2026-09-10', 29],
  ['Saytın dəstəyi', 'sahil', 1200, 'won', 'care', 'Daimi müştəri', '2026-09-23', 8],
  ['Onlayn fırın', 'dadli', 5200, 'won', 'shop', 'Instagram', '2026-10-07', 33],
  ['Loyallıq tətbiqi', 'sahil', 9800, 'won', 'app', 'Daimi müştəri', '2026-10-20', 51],
  ['Brend yenilənməsi', 'nergiz', 2700, 'won', 'brand', 'Daimi müştəri', '2026-10-29', 18],
  ['Payız mağazası', 'lale', 4300, 'won', 'shop', 'Daimi müştəri', '2026-11-11', 20],
  ['Korporativ sayt', 'evim', 3900, 'won', 'site', 'Veb-sayt', '2026-11-24', 30],
  ['İllik dəstək', 'zirve', 1800, 'won', 'care', 'Daimi müştəri', '2026-12-04', 6],
  ['Qış kampaniyası səhifəsi', 'qala', 2100, 'won', 'site', 'Instagram', '2026-12-10', 11],

  ['Xəbər portalı', 'cinar', 5200, 'lost', 'site', 'Veb-sayt', '2026-03-14'],
  ['Sayt köçürülməsi', 'dadli', 1300, 'lost', 'site', 'LinkedIn', '2026-05-30'],
  ['Topdan satış mağazası', 'evim', 9100, 'lost', 'shop', 'Veb-sayt', '2026-07-17'],
  ['Müştəri tətbiqi', 'zirve', 13600, 'lost', 'app', 'Instagram', '2026-09-28'],
  ['Katalog çapı', 'memar', 1700, 'lost', 'brand', 'LinkedIn', '2026-11-19'],
];

export const DEALS: Deal[] = ROWS.map(([title, company, value, stage, service, source, date, days], index) => ({
  id: index + 1,
  title,
  company,
  value,
  stage,
  service,
  source,
  date,
  ...(days === undefined ? {} : { days }),
}));

export interface Task {
  id: number;
  title: string;
  about: string;
  date: string;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
}

export const TASKS: Task[] = [
  { id: 1, title: 'Otel saytının yeni eskizini göndər', about: 'Otaq bron saytı', date: '2026-12-13', priority: 'high', done: false },
  { id: 2, title: 'Menyu şəkillərini istə', about: 'Menyu saytı', date: '2026-12-12', priority: 'medium', done: false },
  { id: 3, title: 'Müqaviləni imzaya göndər', about: 'Müştəri kabineti', date: '2026-12-14', priority: 'high', done: false },
  { id: 4, title: 'Mağazanın qiymət təklifini yaz', about: 'Yeni kolleksiya mağazası', date: '2026-12-14', priority: 'medium', done: false },
  { id: 5, title: 'Növbə ekranını telefonda yoxla', about: 'Onlayn növbə', date: '2026-12-14', priority: 'high', done: false },
  { id: 6, title: 'Kampaniya səhifəsini yayınla', about: 'Qış kampaniyası səhifəsi', date: '2026-12-14', priority: 'low', done: true },
  { id: 7, title: 'Memar Büro ilə görüş', about: 'Portfolio saytı', date: '2026-12-15', priority: 'medium', done: false },
  { id: 8, title: 'Brend kitabının rənglərini seç', about: 'Brend kitabı', date: '2026-12-17', priority: 'low', done: false },
  { id: 9, title: 'Kataloqun şəkillərini sıxışdır', about: 'Mebel kataloqu', date: '2026-12-18', priority: 'low', done: false },
];

export interface Thread {
  id: number;
  from: string;
  company: string;
  subject: string;
  when: string;
  unread: boolean;
  archived: boolean;
  messages: { mine: boolean; text: string; at: string }[];
}

export const THREADS: Thread[] = [
  {
    id: 1, from: 'Nigar Əliyeva', company: 'qala', subject: 'Eskizin ikinci variantı', when: '2 saat əvvəl', unread: true, archived: false,
    messages: [
      { mine: false, text: 'Salam, Tural. İkinci variant daha çox xoşumuza gəldi. Otaq şəkillərini bir az böyütmək olar?', at: '14:10' },
      { mine: true, text: 'Salam, Nigar xanım. Əlbəttə, yeni eskizi bu axşam göndərirəm.', at: '14:32' },
      { mine: false, text: 'Çox sağ olun. Bron düyməsi də telefonda həmişə görünsün, zəhmət olmasa.', at: '15:05' },
    ],
  },
  {
    id: 2, from: 'Kamran Süleymanov', company: 'yol', subject: 'Müqavilə', when: '3 saat əvvəl', unread: true, archived: false,
    messages: [
      { mine: false, text: 'Müqaviləyə baxdıq. Ödənişi üç hissəyə bölsək, bu həftə imzalayarıq.', at: '13:40' },
    ],
  },
  {
    id: 3, from: 'Günel Abbasova', company: 'lale', subject: 'Yeni kolleksiya', when: '5 saat əvvəl', unread: true, archived: false,
    messages: [
      { mine: true, text: 'Salam, Günel xanım. Mağazanın ilk səhifəsi hazırdır, baxıb fikrinizi yazın.', at: '10:15' },
      { mine: false, text: 'Baxdım, çox səliqəlidir. Şəkilləri cümə günü verəcəyəm.', at: '11:50' },
    ],
  },
  {
    id: 4, from: 'Aysel Məmmədova', company: 'nergiz', subject: 'Onlayn növbə', when: 'Dünən', unread: false, archived: false,
    messages: [
      { mine: false, text: 'Pasiyentlər növbəni telefondan ləğv edə biləcək?', at: '09:20' },
      { mine: true, text: 'Bəli, bir toxunuşla. Ləğv olunan saat dərhal başqasına açılır.', at: '09:46' },
    ],
  },
  {
    id: 5, from: 'Elvin Hüseynov', company: 'cinar', subject: 'Dərs cədvəli', when: 'Dünən', unread: false, archived: false,
    messages: [{ mine: false, text: 'Görüşü çərşənbə günü saat 11:00-a keçirə bilərik?', at: '16:30' }],
  },
  {
    id: 6, from: 'Rəşad Quliyev', company: 'sahil', subject: 'Masa sifarişi', when: '3 gün əvvəl', unread: false, archived: false,
    messages: [{ mine: false, text: 'Təklifi aldım, ortağımla baxıb cavab yazacağam.', at: '18:05' }],
  },
];

export interface Signature {
  id: number;
  title: string;
  company: string;
  sent: string;
  signed: number;
  total: number;
  failed: boolean;
}

export const SIGNATURES: Signature[] = [
  { id: 1, title: 'Mebel kataloqu', company: 'evim', sent: '10 saat əvvəl', signed: 0, total: 2, failed: true },
  { id: 2, title: 'Müştəri kabineti', company: 'yol', sent: '2 saat əvvəl', signed: 1, total: 4, failed: false },
  { id: 3, title: 'Brend kitabı', company: 'qala', sent: '6 saat əvvəl', signed: 2, total: 3, failed: false },
  { id: 4, title: 'Portfolio saytı', company: 'memar', sent: 'bazar günü', signed: 1, total: 2, failed: false },
];

export interface Event {
  date: string;
  time: string;
  title: string;
  place: string;
}

export const EVENTS: Event[] = [
  { date: '2026-12-15', time: '09:30', title: 'Görüş, Memar Büro', place: 'Bakı, ofisdə' },
  { date: '2026-12-16', time: '11:00', title: 'Dərs cədvəli tətbiqi', place: 'Onlayn' },
  { date: '2026-12-18', time: '15:00', title: 'Kabinetin təqdimatı', place: 'Sumqayıt' },
  { date: '2026-12-18', time: '17:30', title: 'Kolleksiyanın şəkilləri', place: 'Bakı, butikdə' },
  { date: '2026-12-22', time: '10:00', title: 'Bron saytının yoxlanması', place: 'Onlayn' },
  { date: '2026-12-24', time: '14:00', title: 'Mağazanın yayımı', place: 'Onlayn' },
  { date: '2026-12-28', time: '12:00', title: 'İlin hesabatı', place: 'Studiyada' },
  { date: '2026-12-08', time: '13:00', title: 'Brend kitabı, ilk baxış', place: 'Onlayn' },
  { date: '2026-12-03', time: '16:00', title: 'Yeni müraciətlər', place: 'Studiyada' },
];

/** The sum to win within the chosen period. */
export const TARGET = 60000;
