/** Datas de aniversário são datas de calendário, guardadas como "AAAA-MM-DD" (sem hora nem fuso). */

/** Com quantos dias de antecedência o grupo passa a avisar. */
export const REMINDER_DAYS = 7;

const TIME_ZONE = "America/Sao_Paulo"; // o servidor roda em UTC
const MIN_DATE = "1900-01-01";

/** Data de hoje no Brasil, em "AAAA-MM-DD". */
export function today(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** A data existe no calendário, não é anterior a 1900 nem está no futuro? */
export function birthDateValid(date: string, todayDate = today()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < MIN_DATE || date > todayDate) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  // "2001-02-30" vira março: só vale se a data voltar igual
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

/** Dias até o próximo aniversário (0 = hoje). Quem nasceu em 29/02 comemora em 01/03 nos anos comuns. */
export function daysUntilBirthday(birthDate: string, todayDate = today()) {
  const [year, month, day] = todayDate.split("-").map(Number);
  const [, birthMonth, birthDay] = birthDate.split("-").map(Number);
  const start = Date.UTC(year, month - 1, day);
  let next = Date.UTC(year, birthMonth - 1, birthDay);
  if (next < start) next = Date.UTC(year + 1, birthMonth - 1, birthDay);
  return Math.round((next - start) / 86_400_000);
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "23 de dez" a partir de "AAAA-MM-DD": o ano nunca aparece para os outros membros. */
export function birthdayLabel(birthDate: string) {
  const [, month, day] = birthDate.split("-").map(Number);
  return `${day} de ${MONTHS[month - 1]}`;
}
