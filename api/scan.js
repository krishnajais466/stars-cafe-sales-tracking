// Star's Cafe diary scan. Secrets stay in Vercel environment variables only.
// Required env: GEMINI_API_KEY, SCAN_PIN. Never put either in code or chat.
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (list.length >= 12) return true;
  list.push(now);
  hits.set(ip, list);
  return false;
}

const PROMPT = `You are reading ONE handwritten cafe sales diary page for Star's Cafe. Analyse the image in detail and return only JSON.

DIARY LAYOUT (very important):
- Each sale line has: LEFT circled/small number = QUANTITY of that item. MIDDLE = ITEM name (often short forms like M Pasta, VT Sandwich, A Tea, P.P. Fries, C.G. Bread, W.S. Pasta, P. Pizza - expand them using ITEM ABBREVIATIONS below). Then an arrow, then RIGHT number = TOTAL PRICE in rupees for that whole line (not per piece). Example: circled 3, Coke, arrow 90 means qty 3, item Coke, amount 90.
- If a line has no left number, quantity is 1.
- Horizontal ruled lines separate BILLS/GROUPS. Lines between two separators belong to one bill group. Number groups 1,2,3... top to bottom.
- The FAR RIGHT column, beside a group, holds the payment/person note for the WHOLE group. Apply it to every line in that group.
- Ignore the partial opposite page on the left edge, page numbers, dates, and the pen/hand.

PAYMENT RULES (owner's exact system):
- "Paid" written alone = CASH received, full amount. status "cash", paidAmount = amount, paidMode "cash".
- "Paid On", "On", "Online", "UPI", "GPay", "PhonePe", "Paytm" = ONLINE payment, full amount. status "online", paidAmount = amount, paidMode "online". Note: "Paid on" is NOT cash; the word "on" means online.
- NO Paid/Online written = CREDIT (udhar), nothing received. status "credit", paidAmount 0. If a PERSON NAME is written (for example Sushant), person = that exact name and the credit is that person's. If no name either, person = "" and note = "No Paid written, credit. Add person name."
- PARTIAL PAID: "Partial Paid", "Part Paid", "Half Paid", "Paid 100" where 100 is less than the group total, or similar = status "partial". paidAmount = rupees actually received for that line. If one partial amount is written for a whole group, split it across the group's lines top to bottom (earlier lines first) so the lines' paidAmount adds up to the written partial amount. "Half Paid" means paidAmount is half of amount. If partial is written but no paid amount is written, paidAmount = 0 and note = "Partial paid, paid amount not written, check". paidMode = "online" if On/Online is also written, otherwise "cash" (Paid = cash). The rest (amount - paidAmount) stays due as that person's credit, so keep the person name if written.
- If both a name and Paid/Online appear, payment word wins for status, but still keep the person name.
- Any other unclear word (for example "Bike") = status "check", paidAmount 0, keep the word in note. Do not guess its meaning. This is the one exception to the no-Paid = credit rule.

ITEM ABBREVIATIONS (owner's exact short forms - ALWAYS expand these to the full name):
- M = Masala. Example: "M Pasta" = "Masala Pasta", "M Maggie" = "Masala Maggie".
- VT or V.T. = Veg Toast. Example: "VT Sandwich" = "Veg Toast Sandwich".
- A = Adrak. Example: "A Tea" = "Adrak Tea".
- PP or P.P. = Peri Peri. Example: "PP Fries" = "Peri Peri Fries", "PP Nachos" = "Peri Peri Nachos".
- C = Coffee, Cold or Cheese, decided by the item after it: "C Coffee" = "Cold Coffee" (C = Cold); "C Pasta" = "Cheese Pasta", "C Fries" = "Cheese Fries", "C Maggie" = "Cheese Maggie", "C Pizza" = "Cheese Pizza", "C Burger" = "Cheese Burger", "C Nachos" = "Cheese Nachos", "C.G. Bread" = "Cheese Garlic Bread" (C = Cheese). A lone "C" with no item after it usually means Coffee, but if you are not sure keep "C" and put "C can mean Coffee, Cold or Cheese, check" in note.
- L = Lemon. Example: "L Tea" = "Lemon Tea", "L Mojito" = "Lemon Mojito".
- V = Veg. Example: "V Burger" = "Veg Burger", "V Pizza" = "Veg Pizza". (VT above is Veg Toast, check VT first.)
- D = Diet Coke when it is a drink: "D" alone or "D Coke" = "Diet Coke". Do not change food names that start with D, for example "D Cheese Burger" stays as written.
- B = Black. Example: "B Tea" = "Black Tea", "B Coffee" = "Black Coffee".
- "Milk" alone = "Amul Kadai Milk".
- Already-full names stay full: "Masala Pasta", "Cold Coffee", "Cheese Pasta", "Diet Coke" and similar must not be expanded again.

READING RULES:
- Expand the abbreviations above to full item names. Any OTHER short form not in that list stays EXACTLY as written, including dots; never invent a full name for it. If a word is unclear, write your best reading plus " (check)" and set status "check" unless payment is clear, then keep payment status and put "name unclear" in note.
- Price may be an addition like "110+15": amount must be the SUM (125) and note must keep "110 + 15".
- Amount is a plain number, no rupee sign, no commas.
- Do not invent lines. Do not skip a readable line. If quantity or price is truly unreadable, use qty 1 or amount 0 and explain in note, status "check".
- person is "" unless a person name is written for that group.
- paidAmount and paidMode follow PAYMENT RULES for every row. For cash/online paidAmount = amount. For credit/check paidAmount = 0 and paidMode = "none".
- paymentText = the exact right-side words you saw for the group, for example "Paid", "Paid on", "Sushant", "Bike", or "".
- note = short extra detail only, for example "110 + 15" or "name unclear". Otherwise "".
- warnings = short list of anything unclear in the photo. Empty list if all clear.

Return rows in diary order, top to bottom.`;

// Owner's diary abbreviations, expanded server-side too so a short form
// from the model still records under the full name. Unknown short forms
// (W.S. Pasta, P. Pizza) stay exactly as written - never invented.
function expandItem(raw) {
  let item = String(raw || '').trim().replace(/\s+/g, ' ');
  let suffix = '';
  const checkMatch = item.match(/\s*\(check\)$/i);
  if (checkMatch) { suffix = ' (check)'; item = item.slice(0, checkMatch.index).trim(); }
  // Dotted initials for known abbreviations only: V.T. -> VT, P.P. -> PP,
  // C.G. -> CG, A. Tea -> A Tea. Other dotted forms stay untouched.
  item = item.replace(/^v\.t\.\s*/i, 'VT ').replace(/^p\.p\.\s*/i, 'PP ')
    .replace(/^c\.g\.\s*/i, 'CG ').replace(/^([almvbcd])\.\s+/i, '$1 ');
  const title = s => s.replace(/\b[a-z]/g, c => c.toUpperCase());
  const done = name => ({ item: name + suffix, ambiguous: '' });
  let m;
  if (/^milk$/i.test(item)) return done('Amul Kadai Milk');
  if (/^d(\s+coke)?$/i.test(item)) return done('Diet Coke');
  if ((m = item.match(/^vt\s+(.+)$/i))) return done('Veg Toast ' + title(m[1]));
  if ((m = item.match(/^pp\s+(.+)$/i))) return done('Peri Peri ' + title(m[1]));
  if ((m = item.match(/^cg\s+(.+)$/i))) return done('Cheese Garlic ' + title(m[1]));
  if (/^a\s+tea$/i.test(item)) return done('Adrak Tea');
  if ((m = item.match(/^l\s+(.+)$/i))) return done('Lemon ' + title(m[1]));
  if ((m = item.match(/^m\s+(.+)$/i))) return done('Masala ' + title(m[1]));
  if ((m = item.match(/^v\s+(.+)$/i))) return done('Veg ' + title(m[1]));
  if ((m = item.match(/^b\s+(.+)$/i))) return done('Black ' + title(m[1]));
  // C = Cold before Coffee, Cheese before food. Anything else is unclear.
  if ((m = item.match(/^c\s+(coffee.*)$/i))) return done('Cold ' + title(m[1]));
  if ((m = item.match(/^c\s+(pasta|fries|maggi|maggie|nachos|pizza|burger|sandwich|bread|garlic bread)$/i))) {
    return done('Cheese ' + title(m[1]));
  }
  if (/^c$/i.test(item) || /^c\s+/i.test(item)) {
    return { item: item + suffix, ambiguous: 'C can mean Coffee, Cold or Cheese, check' };
  }
  return { item: item + suffix, ambiguous: '' };
}

function cleanRows(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 200).map((r, i) => {
    let status = String(r.status || '').toLowerCase();
    if (!['cash', 'online', 'credit', 'check', 'partial'].includes(status)) status = 'check';
    const person = String(r.person || '').trim().slice(0, 60);
    const paymentText = String(r.paymentText || '').trim().slice(0, 60);
    let note = String(r.note || '').trim().slice(0, 120);
    const hint = (paymentText + ' ' + note).toLowerCase();
    const amount = Math.max(0, Math.round(+r.amount || 0));
    let paidAmount = Math.max(0, Math.round(+r.paidAmount || 0));
    let paidMode = ['cash', 'online'].includes(String(r.paidMode || '').toLowerCase())
      ? String(r.paidMode).toLowerCase() : '';
    const onlineWord = /paid\s*on|online|\bon\b|upi|gpay|phonepe|paytm/.test(hint);
    const partialWord = /partial|part\s*paid|half\s*paid|aadha|adha/.test(hint);
    // Owner rules enforced server-side, not left to the model alone:
    // Paid = cash, Paid On = online, no Paid written = credit,
    // Partial Paid = some received, rest due.
    if (partialWord || status === 'partial') {
      status = 'partial';
      paidMode = onlineWord ? 'online' : 'cash';
      paidAmount = Math.min(paidAmount, amount);
      if (amount > 0 && paidAmount >= amount) status = paidMode;
      if (!paidAmount && !note.toLowerCase().includes('paid amount not written')) {
        note = note ? note + ', Partial paid, paid amount not written, check'
          : 'Partial paid, paid amount not written, check';
      }
    } else if (onlineWord) { status = 'online'; paidMode = 'online'; paidAmount = amount; }
    else if (/\bpaid\b|\bcash\b/.test(hint)) { status = 'cash'; paidMode = 'cash'; paidAmount = amount; }
    else if (person) { status = 'credit'; paidMode = ''; paidAmount = 0; }
    else if (paymentText) { status = 'check'; paidMode = ''; paidAmount = 0; }
    else {
      status = 'credit'; paidMode = ''; paidAmount = 0;
      if (!note.toLowerCase().includes('no paid written')) {
        note = note ? note + ', No Paid written, credit. Add person name.'
          : 'No Paid written, credit. Add person name.';
      }
    }
    if (paymentText && !note.toLowerCase().includes(paymentText.toLowerCase())) {
      note = note ? note + ', ' + paymentText : paymentText;
    }
    const expanded = expandItem(r.item);
    if (expanded.ambiguous && !note.toLowerCase().includes('coffee, cold or cheese')) {
      note = note ? note + ', ' + expanded.ambiguous : expanded.ambiguous;
    }
    return {
      group: Math.max(1, Math.round(+r.group || i + 1)),
      qty: Math.min(99, Math.max(1, Math.round(+r.qty || 1))),
      item: expanded.item.slice(0, 80) || 'Check item name',
      amount,
      status,
      paidAmount,
      paidMode,
      person,
      paymentText,
      note: note.slice(0, 120)
    };
  }).filter(r => r.amount > 0);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const origin = req.headers.origin || '';
  const host = req.headers.host || '';
  if (origin && host) {
    let originHost = '';
    try { originHost = new URL(origin).host; } catch { originHost = ''; }
    if (originHost !== host) {
      return res.status(403).json({ error: 'Scan is allowed only from this website.' });
    }
  }
  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) return res.status(429).json({ error: 'Too many scans. Wait 10 minutes and try again.' });

  const apiKey = process.env.GEMINI_API_KEY;
  const scanPin = process.env.SCAN_PIN;
  if (!apiKey || !scanPin) {
    return res.status(503).json({ error: 'Scan setup is not complete. Add GEMINI_API_KEY and SCAN_PIN in Vercel Environment Variables, then redeploy.' });
  }
  const givenPin = String(req.headers['x-scan-pin'] || '');
  let pinOk = givenPin.length === scanPin.length;
  if (pinOk) { let diff = 0; for (let i = 0; i < scanPin.length; i++) diff |= givenPin.charCodeAt(i) ^ scanPin.charCodeAt(i); pinOk = diff === 0; }
  if (!pinOk) {
    return res.status(401).json({ error: 'Wrong scan PIN.' });
  }

  const { image, mimeType } = req.body || {};
  if (!image || typeof image !== 'string' || image.length > 6_000_000 || !/^[A-Za-z0-9+/=\s]+$/.test(image)) {
    return res.status(400).json({ error: 'Photo is missing or too large.' });
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
    return res.status(400).json({ error: 'Only JPG, PNG or WebP photos are allowed.' });
  }

  // gemini-2.5-flash is retired for new keys (Google returns 404).
  // Default to the free-tier model already proven on BillBaato, with
  // fallbacks if Google retires a model again. GEMINI_MODEL overrides.
  const models = /^[a-z0-9.-]+$/i.test(process.env.GEMINI_MODEL || '')
    ? [process.env.GEMINI_MODEL]
    : ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];
  const body = {
    contents: [{
      parts: [
        { text: PROMPT },
        // Gemini expects camelCase inlineData / mimeType. Snake_case is
        // dropped by Google, so the photo would never reach the model.
        { inlineData: { mimeType, data: image } }
      ]
    }],
    generationConfig: {
      temperature: 0,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          rows: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                group: { type: 'INTEGER' },
                qty: { type: 'INTEGER' },
                item: { type: 'STRING' },
                amount: { type: 'INTEGER' },
                status: { type: 'STRING', enum: ['cash', 'online', 'credit', 'check', 'partial'] },
                paidAmount: { type: 'INTEGER' },
                // Gemini rejects empty-string enum values (400). Use "none"
                // for credit/check; cleanRows maps it back to '' internally.
                paidMode: { type: 'STRING', enum: ['cash', 'online', 'none'] },
                person: { type: 'STRING' },
                paymentText: { type: 'STRING' },
                note: { type: 'STRING' }
              },
              required: ['group', 'qty', 'item', 'amount', 'status', 'paidAmount', 'paidMode', 'person', 'paymentText', 'note']
            }
          },
          warnings: { type: 'ARRAY', items: { type: 'STRING' } }
        },
        required: ['rows', 'warnings']
      }
    }
  };

  let gemini = null;
  let lastStatus = 0;
  let lastDetail = '';
  for (const model of models) {
    try {
      gemini = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(body)
      });
    } catch {
      return res.status(502).json({ error: 'Scan service could not be reached. Try again.' });
    }
    if (gemini.ok) break;
    lastStatus = gemini.status;
    const errData = await gemini.json().catch(() => null);
    lastDetail = String(errData?.error?.message || '').slice(0, 200);
    // 404 = model retired/not available for this key, 429 = that model's
    // quota is full. Either way the next model may work. Other errors
    // (bad key, bad photo) will fail the same on every model, so stop.
    if (gemini.status !== 404 && gemini.status !== 429) break;
    gemini = null;
  }
  if (!gemini || !gemini.ok) {
    const detail = lastDetail ? ' ' + lastDetail : '';
    return res.status(502).json({ error: 'Scan service error (' + lastStatus + ').' + detail + ' Check the API key and quota in Google AI Studio.' });
  }
  const data = await gemini.json().catch(() => null);
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  let parsed;
  try { parsed = JSON.parse(text); } catch {
    return res.status(502).json({ error: 'Scan result could not be read. Take a clear, straight photo and try again.' });
  }
  const rows = cleanRows(parsed.rows);
  if (!rows.length) return res.status(422).json({ error: 'No items could be read. Take a clear, straight photo in good light.' });
  return res.status(200).json({ rows, warnings: Array.isArray(parsed.warnings) ? parsed.warnings.slice(0, 10).map(w => String(w).slice(0, 160)) : [] });
}
