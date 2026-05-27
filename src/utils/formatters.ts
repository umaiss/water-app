export type Units = 'ml' | 'oz';

export function fmtAmt(ml: number, units: Units): string {
  if (units === 'oz') return `${Math.round(ml / 29.5735)} fl oz`;
  if (ml >= 1000) return `${(ml / 1000).toFixed(1)}L`;
  return `${ml}ml`;
}

export function unitLabel(units: Units): string {
  return units === 'oz' ? 'fl oz' : 'ml';
}

export function displayInUnit(ml: number, units: Units): number {
  if (units === 'oz') return Math.round(ml / 29.5735);
  return ml;
}

export function goalDisplay(goalMl: number, units: Units): string {
  if (units === 'oz') return String(Math.round(goalMl / 29.5735));
  return (goalMl / 1000).toFixed(1);
}

export function goalUnit(units: Units): string {
  return units === 'oz' ? 'fl oz' : 'L';
}

export function nowLabel(h: number, m: number): string {
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  const mm = String(m).padStart(2, '0');
  return `${hh}:${mm} ${ampm}`;
}

export function formatHour(h: number): string {
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:00 ${ampm}`;
}
