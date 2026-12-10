const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const IST = 330 * 60_000
/** "12 Dec", in India's time (months are always three letters). */
export const shortDate = (iso: string) => { const d = new Date(Date.parse(iso) + IST); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}` }
/** "Tue, 9 Dec" for a day the API gives as YYYY-MM-DD (already India's). */
export const dayName = (day: string) => { const d = new Date(`${day}T00:00:00Z`); return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}` }
