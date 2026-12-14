import { COMPANIES, MONTHS, MONTHS_LONG, OPEN_STAGES, SERVICES, SOURCES, STAGES, TODAY, WEEKDAYS, type Deal, type ServiceId, type StageId } from './crm';

const DAY = 86_400_000;
const spaced = (value: number) => String(value).replace(/\B(?=(\d{3})+$)/g, ' ');

export const money = (value: number) => `${spaced(Math.round(value))} ₼`;
/** 58600 -> "58,6 min ₼" for places where the full number does not fit. */
export const shortMoney = (value: number) =>
  value >= 1000 ? `${(Math.round(value / 100) / 10).toString().replace('.', ',')} min ₼` : `${Math.round(value)} ₼`;

export const parseDay = (value: string) => {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};
export const toDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const dayDistance = (value: string) => Math.round((parseDay(value).getTime() - TODAY.getTime()) / DAY);
export const shortDate = (value: string) => {
  const date = parseDay(value);
  return `${date.getDate()} ${MONTHS[date.getMonth()]!.toLocaleLowerCase('az')}`;
};
export const longDate = (date: Date) => `${date.getDate()} ${MONTHS_LONG[date.getMonth()]}, ${WEEKDAYS[date.getDay()]}`;
export const dayLabel = (value: string) => {
  const distance = dayDistance(value);
  if (distance === 0) return 'Bu gün';
  if (distance === 1) return 'Sabah';
  if (distance === -1) return 'Dünən';
  return distance < 0 ? `${-distance} gün əvvəl` : shortDate(value);
};

export const companyName = (id: string) => COMPANIES.find((company) => company.id === id)?.name ?? id;
export const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('');

export const sum = (deals: Deal[]) => deals.reduce((total, deal) => total + deal.value, 0);
export const inStage = (deals: Deal[], stage: StageId) => deals.filter((deal) => deal.stage === stage);
export const openDeals = (deals: Deal[]) => deals.filter((deal) => OPEN_STAGES.includes(deal.stage));
export const forecast = (deals: Deal[]) =>
  openDeals(deals).reduce((total, deal) => total + deal.value * STAGES.find((stage) => stage.id === deal.stage)!.chance, 0);

/** Won revenue for each month of the year, January first. */
export const wonByMonth = (deals: Deal[]) =>
  MONTHS.map((_, month) => sum(inStage(deals, 'won').filter((deal) => parseDay(deal.date).getMonth() === month && parseDay(deal.date).getFullYear() === TODAY.getFullYear())));

export const openBySource = (deals: Deal[]) =>
  SOURCES.map((source) => {
    const won = inStage(deals, 'won').filter((deal) => deal.source === source).length;
    const lost = inStage(deals, 'lost').filter((deal) => deal.source === source).length;
    return { source, value: sum(openDeals(deals).filter((deal) => deal.source === source)), won, closed: won + lost, rate: won + lost ? won / (won + lost) : 0 };
  }).sort((a, b) => b.value - a.value);

export const wonWithin = (deals: Deal[], days: number) =>
  inStage(deals, 'won').filter((deal) => {
    const distance = dayDistance(deal.date);
    return distance <= 0 && distance > -days;
  });

export const byService = (deals: Deal[]): { id: ServiceId; name: string; value: number }[] =>
  SERVICES.map(({ id, name }) => ({ id, name, value: sum(deals.filter((deal) => deal.service === id)) }));

/** How many deals ever reached each stage. A closed deal is counted as having passed through all of them. */
export const funnel = (deals: Deal[]) => {
  const steps: StageId[] = [...OPEN_STAGES, 'won'];
  const lost = inStage(deals, 'lost').length;
  return steps.map((stage, index) => ({
    stage,
    name: STAGES.find((item) => item.id === stage)!.name,
    count: deals.filter((deal) => steps.indexOf(deal.stage) >= index).length + (stage === 'won' ? 0 : lost),
  }));
};
