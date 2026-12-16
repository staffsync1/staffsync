/**
 * External public APIs used by StaffSync widgets.
 * All calls fail gracefully — widgets render fallbacks on error.
 */

// Daily corporate quote — tries multiple public APIs, then a built-in list
const LOCAL_QUOTES = [
  { content: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { content: 'Quality is not an act, it is a habit.', author: 'Aristotle' },
  { content: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { content: 'Success is not final, failure is not fatal: it is the courage to continue that counts.', author: 'Winston Churchill' },
  { content: 'The future belongs to those who believe in the beauty of their dreams.', author: 'Eleanor Roosevelt' },
  { content: 'It always seems impossible until it is done.', author: 'Nelson Mandela' },
  { content: 'Innovation distinguishes between a leader and a follower.', author: 'Steve Jobs' },
  { content: 'Your work is going to fill a large part of your life, so make it great.', author: 'Steve Jobs' },
  { content: 'The harder I work, the luckier I get.', author: 'Samuel Goldwyn' },
  { content: 'Teamwork makes the dream work.', author: 'John C. Maxwell' }
];

const tryFetchJson = async (url, timeoutMs = 5000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
};

export const fetchQuote = async () => {
  // 1) quotable
  try {
    const data = await tryFetchJson('https://api.quotable.io/random?tags=technology|business|inspirational');
    if (data.content) return { content: data.content, author: data.author };
  } catch { /* next source */ }

  // 2) dummyjson
  try {
    const data = await tryFetchJson('https://dummyjson.com/quotes/random');
    if (data.quote) return { content: data.quote, author: data.author };
  } catch { /* next source */ }

  // 3) built-in fallback (offline-safe)
  return LOCAL_QUOTES[Math.floor(Math.random() * LOCAL_QUOTES.length)];
};

// Public holidays for a country/year
export const fetchHolidays = async (year = new Date().getFullYear(), country = 'US') => {
  const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`);
  if (!res.ok) throw new Error('Holiday service unavailable');
  const data = await res.json();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // Upcoming holidays only
  return data.filter((h) => new Date(h.date) >= today).slice(0, 5);
};

// Currency exchange rates
export const fetchRates = async (base = 'USD') => {
  const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
  if (!res.ok) throw new Error('Currency service unavailable');
  const data = await res.json();
  if (!data.rates) throw new Error('Currency service unavailable');
  return data.rates;
};

export const convertCurrency = (amount, from, to, rates) => {
  if (!rates) return null;
  const inBase = amount / (rates[from] || 1);
  return inBase * (rates[to] || 1);
};
