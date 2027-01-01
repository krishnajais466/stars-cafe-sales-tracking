// Star's Cafe diary scan. Secrets stay in Vercel environment variables only.
// Required env: GEMINI_API_KEY, SCAN_PIN. Never put either in code or chat.
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (list.length >= 40) return true;
  list.push(now);
  hits.set(ip, list);
  return false;
}

const PROMPT = `You are reading ONE handwritten cafe sales diary page only. Other pages and faint bleed-through text in the photo must be ignored completely. for Star's Cafe. Analyse the image in detail and return only JSON.

DIARY LAYOUT (very important):
- Each sale line has: LEFT circled/small number = QUANTITY of that item. MIDDLE = ITEM name (often short forms like M Pasta, VT Sandwich, A Tea, P.P. Fries, C.G. Bread, W.S. Pasta, P. Pizza - expand them using ITEM ABBREVIATIONS (owner's short-form system - ALWAYS expand these to the full menu name):
The owner writes flavour initial(s) + category word. Confirmed by owner: M = Masala (M Pasta), VT = Veg Toast (VT Sandwich), A = Adrak (A Tea), PP = Peri Peri (PP Fries), C = Cheese before food / Cold before Coffee (C Pasta = Cheese Pasta, C Coffee = Cold Coffee, C.G. Bread = Cheese Garlic Bread), L = Lemon (L Tea), V = Veg (V Burger), D = Diet Coke, B = Black (B Tea, B Coffee), Milk = Amul Kadai Milk. Same system for the whole menu:
- Ch = Chocolate (Ch Tea, Ch Coffee, Ch Bread, Ch Shake, Ch Ice Tea). St = Strawberry (St Mojito, St Shake, St Ice Tea). Cn = Corn (Cn Pizza, Cn Maggie) because C already means Cheese. CC Maggie = Corn Cheese Maggie. PPC Fries = Peri Peri Cheese Fries.
- Pizza: J = Jain, VC = Veg Cheese, P = Paneer, TP = Tandoori Paneer, PB = Paneer Barbeque, SS/Spl = Star's Special. Example "P. Pizza" = Paneer Pizza, "TP Pizza" = Tandoori Paneer Pizza.
- Sandwich: V = Veg, VT = Veg Toast, VCT = Veg Cheese Toast, VCG = Veg Cheese Grilled, TP = Tandoori Paneer.
- Burger: V = Veg, PP = Peri Peri, Db = Double, C = Cheese, DC = D Cheese, P = Paneer.
- Pasta: M = Masala, C = Cheese, RS = Red Sauce, WS = White Sauce, PS = Pink Sauce. Example "W.S. Pasta" = White Sauce Pasta.
- Fries: P = Plain, C = Cheese, PP = Peri Peri, PPC = Peri Peri Cheese.
- Bread: J = Jam, Bu = Butter, Ch = Chocolate, G = Garlic, CG = Cheese Garlic.
- Maggie: P = Plain, M = Masala, Cn = Corn, C = Cheese, CC = Corn Cheese.
- Nachos: P = Plain, C = Cheese, S = Salsa, PP = Peri Peri, J = Jalapeno.
- Tea: R = Regular, A = Adrak, E = Elaichi, L = Lemon, Ch = Chocolate, G = Green.
- Coffee: B = Black, R = Regular, Ch = Chocolate, C = Cold, ChC = Chocolate Cold, CCI / C Coffee Icecream = Cold Coffee Icecream. A lone "C" with no item after it usually means Coffee; if unsure keep "C" and note "C can mean Coffee, Cold or Cheese, check".
- Mojito: Mi = Mint, L = Lemon, GA = Green Apple, Pe/P = Peach, St = Strawberry, BL = Blue Lagoon.
- Ice Tea: LIT = Lemon Ice Tea, ChIT = Chocolate Ice Tea, StIT = Strawberry Ice Tea.
- Milkshake (diary may write only "Shake"): Va = Vanilla, Ch = Chocolate, Pi/P = Pineapple, O = Oreo, Ma = Mango, KK = Kit Kat, St = Strawberry, BS = Butterscotch, Ka = Kaju.
- Freakshake (diary may write "Freak"): O = Oreo, KK = Kitkat, Br = Brownie.
- Dessert: HC = Hot Chocolate, Br = Brownie, CLC = Choco Lava Cake, Ch Brownie = Chocolate Brownie.
- Add-Ons: EC = Extra Cheese, EP = Extra Paneer, EM = Extra Mushroom, Dip = Dips, KS/Ketchup = Ketchup Sachet.
- Drinks: W = Water, Cool = Coolsberg, RB = Redbull, Coke, TU = Thumbs Up, D/DC = Diet Coke, Mon = Monster.
- Combos: DI Combo = Dine-In Combo, BC Combo = Burger Combo, IC Combo = Icecream Combo. "PC Combo" is Pasta Combo at 299 or Pizza Combo at 499 - decide by the line price.
- Single letters P, J, S, G, R, O, K mean different flavours in different categories (P Pizza = Paneer, P Fries = Plain, P Mojito = Peach; J Pizza = Jain, J Bread = Jam, J Nachos = Jalapeno). The category word after the letter decides. Never expand a single letter without its category word, except D = Diet Coke, W = Water and Milk = Amul Kadai Milk.
- PRICE CHECK: menu prices (rupees) - Combo 199/299/299/499/199 (Dine-In/Burger/Pasta/Pizza/Icecream); Pizza Jain/Cheese/Corn/Veg Cheese 169, Paneer 199, Tandoori Paneer/Paneer Barbeque 249, Star's Special 299; Sandwich Veg 79, Veg Toast 89, Veg Cheese Toast 99, Veg Cheese Grilled 149, Tandoori Paneer 159; Burger Veg 69, Peri Peri 79, Double/Cheese 99, D Cheese 109, Paneer 149; Pasta Masala 79, Cheese 99, Red/White/Pink Sauce 149; Fries Plain 99, Cheese/Peri Peri 109, Peri Peri Cheese 149; Bread Jam 39, Butter 49, Chocolate 59, Garlic 89, Cheese Garlic 99; Maggie Plain 69, Masala 79, Corn 89, Cheese 99, Corn Cheese 109; Nachos Plain 69, Cheese/Salsa/Peri Peri/Jalapeno 79; Tea Regular 20, Adrak/Elaichi/Lemon 25, Chocolate 30, Green 35; Coffee Black 20, Regular 30, Chocolate 35, Cold 89, Chocolate Cold 99, Cold Coffee Icecream 149; Mojito Mint/Lemon/Green Apple/Peach/Strawberry 79, Blue Lagoon 89; Ice Tea Lemon/Chocolate/Strawberry 99; Milkshake Vanilla/Chocolate/Pineapple/Oreo/Mango/Kit Kat/Strawberry/Butterscotch 99, Kaju 149; Freakshake Oreo/Kitkat/Brownie 149; Dessert Hot Chocolate 99, Brownie/Choco Lava Cake 149, Chocolate Brownie 179; Add-Ons Extra Cheese 49, Extra Paneer/Mushroom/Dips 39, Ketchup Sachet 2; Drinks Water 15, Coke/Thumbs Up 30, Diet Coke 55, Coolsberg/Redbull 149, Monster 150; Amul Kadai Milk 30.
- If only the category is written (for example just "Tea" or "Burger"), use amount divided by qty against the menu prices: if exactly one menu item of that category has that price, record that full name; if two or more share the price (Tea 25, Burger 99) keep the category word and note "which one, check". Discounts can change the price, so if the price matches nothing, keep the name as written and note "price not matching menu, check" - never force a name.
- Already-full names stay full and must not be expanded again.

PAYMENT RULES (right-side column, very important):
- The right-side words belong to the WHOLE order group between two hand-drawn lines. Apply the same payment to every item in that group, even if you write it on only one row.
- VERTICAL ALIGNMENT (do not swap notes between neighbours): a right-side note belongs ONLY to the order group whose item rows are at the SAME HEIGHT on the page, between the same two separator lines. Before returning, go group by group from top to bottom and match each right-side note to the group at its own vertical level. Never give a note to the group above it or below it, and never shift notes down by one group. Neighbouring groups often have different notes (for example one group "Paid on" and the very next group "Bike") - keep each note with its own group exactly. Each right-side note is used for exactly one group.
- CROSSED-OUT WORDS ARE CANCELLED: any word with a pen line drawn THROUGH its middle is crossed out - ignore it completely, as if it was never written. Do not put a crossed-out word in paymentText, person or note. Example: "Paid" with "on" crossed out below it means paymentText is exactly "Paid" and the payment is CASH, not online. A line UNDER a word is only an underline for emphasis - that word still counts normally. Only a line through the word itself cancels it.
- "Paid" alone = status "cash", paidMode "cash", paidAmount = amount, person "".
- "Paid on" / "On" / "Online" / "UPI" = status "online", paidMode "online", paidAmount = amount, person "".
- ANY name or word written on the right side INSTEAD of Paid means CREDIT under that exact name. Examples: "Bank" = credit, person "Bank". "Bike" = credit, person "Bike". "Sushant" = credit, person "Sushant". "F" / "F2" / "F3" = credit Furniture Shop / Furniture Shop 2 / Furniture Shop 3. "Office" / "Head Office" = credit Lakshmi Dhule Office. A readable name is NEVER cash, NEVER online and NEVER check just because the name is unfamiliar. For credit: status "credit", paidMode "none", paidAmount 0, person = that name.
- "Paid" or "Paid on" together with a name (example "Paid on Bike") means that person paid: status cash/online as written, person = the name.
- "Partial Paid" / "Part Paid" / "Half Paid", or "Paid" with a smaller amount (example "Paid 50" on a 150 bill): status "partial", paidAmount = amount received, paidMode "cash" (or "online" if On/Online is also written), person = any name written, the rest stays due as credit.
- Nothing written on the right side = credit with no name: status "credit", paidMode "none", paidAmount 0, person "".
- Use status "check" for payment ONLY when the right-side writing is truly unreadable scribble, never for a readable name like Bank or Bike.

READING RULES:
- Expand the abbreviations above to full item names. Any OTHER short form not in that list and not matching a menu item stays EXACTLY as written, including dots; never invent a full name for it. If a word is unclear, write your best reading plus " (check)" and set status "check" unless payment is clear, then keep payment status and put "name unclear" in note.
- Price may be an addition like "110+15": amount must be the SUM (125) and note must keep "110 + 15".
- Amount is a plain number, no rupee sign, no commas.
- Do not invent lines. Do not skip a readable line. If quantity or price is truly unreadable, use qty 1 or amount 0 and explain in note, status "check".
- person is "" unless a name is written for that group. Any readable right-side name (Bank, Bike, Sushant, F3, Office) goes in person exactly, expanded only for F/F2/F3 and Office/Head Office as above.
- paidAmount and paidMode follow PAYMENT RULES for every row. For cash/online paidAmount = amount. For credit/check paidAmount = 0 and paidMode = "none".
- paymentText = the exact UNCROSSED right-side words at the same height as the group, for example "Paid", "Paid on", "Bank", "Sushant", "Bike", or "". Crossed-out words never appear in paymentText. Copy it on every row of the group.
- note = short extra detail only, for example "110 + 15" or "name unclear". Otherwise "".
- separatorLines = how many dark hand-drawn order separator lines you counted on the page (printed ruling does not count).
- warnings = short list of anything unclear in the photo. Empty list if all clear.

Return rows in diary order, top to bottom.`;

// Every menu item's diary shortcut, from the owner's confirmed system:
// flavour initial(s) + category word (M Pasta, VT Sandwich, PP Fries,
// A Tea). Ch = Chocolate, St = Strawberry, Cn = Corn so C stays
// Cheese/Cold/Coffee. Keys are normalised: lower case, dots removed.
const ITEM_SHORTCUTS = {
  "di combo": "Dine-In Combo",
  "dine in combo": "Dine-In Combo",
  "bc combo": "Burger Combo",
  "b combo": "Burger Combo",
  "burger combo": "Burger Combo",
  "pasta combo": "Pasta Combo",
  "pizza combo": "Pizza Combo",
  "ic combo": "Icecream Combo",
  "icecream combo": "Icecream Combo",
  "j pizza": "Jain Pizza",
  "c pizza": "Cheese Pizza",
  "cn pizza": "Corn Pizza",
  "corn pizza": "Corn Pizza",
  "vc pizza": "Veg Cheese Pizza",
  "p pizza": "Paneer Pizza",
  "tp pizza": "Tandoori Paneer Pizza",
  "pb pizza": "Paneer Barbeque Pizza",
  "ss pizza": "Star's Special Pizza",
  "spl pizza": "Star's Special Pizza",
  "special pizza": "Star's Special Pizza",
  "v sandwich": "Veg Sandwich",
  "vt sandwich": "Veg Toast Sandwich",
  "vct sandwich": "Veg Cheese Toast Sandwich",
  "vc toast sandwich": "Veg Cheese Toast Sandwich",
  "vcg sandwich": "Veg Cheese Grilled Sandwich",
  "vc grilled sandwich": "Veg Cheese Grilled Sandwich",
  "tp sandwich": "Tandoori Paneer Sandwich",
  "v burger": "Veg Burger",
  "pp burger": "Peri Peri Burger",
  "db burger": "Double Burger",
  "double burger": "Double Burger",
  "c burger": "Cheese Burger",
  "dc burger": "D Cheese Burger",
  "d cheese burger": "D Cheese Burger",
  "p burger": "Paneer Burger",
  "m pasta": "Masala Pasta",
  "c pasta": "Cheese Pasta",
  "rs pasta": "Red Sauce Pasta",
  "ws pasta": "White Sauce Pasta",
  "ps pasta": "Pink Sauce Pasta",
  "p fries": "Plain Fries",
  "c fries": "Cheese Fries",
  "pp fries": "Peri Peri Fries",
  "ppc fries": "Peri Peri Cheese Fries",
  "pp cheese fries": "Peri Peri Cheese Fries",
  "j bread": "Jam Bread",
  "bu bread": "Butter Bread",
  "ch bread": "Chocolate Bread",
  "g bread": "Garlic Bread",
  "cg bread": "Cheese Garlic Bread",
  "p maggie": "Plain Maggie",
  "p maggi": "Plain Maggie",
  "m maggie": "Masala Maggie",
  "m maggi": "Masala Maggie",
  "cn maggie": "Corn Maggie",
  "corn maggie": "Corn Maggie",
  "c maggie": "Cheese Maggie",
  "c maggi": "Cheese Maggie",
  "cc maggie": "Corn Cheese Maggie",
  "corn cheese maggie": "Corn Cheese Maggie",
  "p nachos": "Plain Nachos",
  "c nachos": "Cheese Nachos",
  "s nachos": "Salsa Nachos",
  "pp nachos": "Peri Peri Nachos",
  "j nachos": "Jalapeno Nachos",
  "r tea": "Regular Tea",
  "a tea": "Adrak Tea",
  "e tea": "Elaichi Tea",
  "l tea": "Lemon Tea",
  "ch tea": "Chocolate Tea",
  "g tea": "Green Tea",
  "b coffee": "Black Coffee",
  "r coffee": "Regular Coffee",
  "ch coffee": "Chocolate Coffee",
  "c coffee": "Cold Coffee",
  "chc coffee": "Chocolate Cold Coffee",
  "ch cold coffee": "Chocolate Cold Coffee",
  "cci": "Cold Coffee Icecream",
  "c coffee icecream": "Cold Coffee Icecream",
  "cold coffee icecream": "Cold Coffee Icecream",
  "mi mojito": "Mint Mojito",
  "mint mojito": "Mint Mojito",
  "l mojito": "Lemon Mojito",
  "ga mojito": "Green Apple Mojito",
  "pe mojito": "Peach Mojito",
  "p mojito": "Peach Mojito",
  "st mojito": "Strawberry Mojito",
  "bl mojito": "Blue Lagoon Mojito",
  "l ice tea": "Lemon Ice Tea",
  "lit": "Lemon Ice Tea",
  "ch ice tea": "Chocolate Ice Tea",
  "chit": "Chocolate Ice Tea",
  "st ice tea": "Strawberry Ice Tea",
  "stit": "Strawberry Ice Tea",
  "va shake": "Vanilla Milkshake",
  "va milkshake": "Vanilla Milkshake",
  "vanilla shake": "Vanilla Milkshake",
  "ch shake": "Chocolate Milkshake",
  "ch milkshake": "Chocolate Milkshake",
  "pi shake": "Pineapple Milkshake",
  "pi milkshake": "Pineapple Milkshake",
  "p shake": "Pineapple Milkshake",
  "o shake": "Oreo Milkshake",
  "o milkshake": "Oreo Milkshake",
  "ma shake": "Mango Milkshake",
  "ma milkshake": "Mango Milkshake",
  "kk shake": "Kit Kat Milkshake",
  "kk milkshake": "Kit Kat Milkshake",
  "kitkat shake": "Kit Kat Milkshake",
  "st shake": "Strawberry Milkshake",
  "st milkshake": "Strawberry Milkshake",
  "bs shake": "Butterscotch Milkshake",
  "bs milkshake": "Butterscotch Milkshake",
  "ka shake": "Kaju Milkshake",
  "ka milkshake": "Kaju Milkshake",
  "kaju shake": "Kaju Milkshake",
  "o freakshake": "Oreo Freakshake",
  "o freak": "Oreo Freakshake",
  "kk freakshake": "Kitkat Freakshake",
  "kk freak": "Kitkat Freakshake",
  "br freakshake": "Brownie Freakshake",
  "br freak": "Brownie Freakshake",
  "hc": "Hot Chocolate",
  "hot chocolate": "Hot Chocolate",
  "br": "Brownie",
  "brownie": "Brownie",
  "clc": "Choco Lava Cake",
  "choco lava": "Choco Lava Cake",
  "choco lava cake": "Choco Lava Cake",
  "cb dessert": "Chocolate Brownie",
  "ch brownie": "Chocolate Brownie",
  "chocolate brownie": "Chocolate Brownie",
  "ec": "Extra Cheese",
  "extra cheese": "Extra Cheese",
  "ep": "Extra Paneer",
  "extra paneer": "Extra Paneer",
  "em": "Extra Mushroom",
  "extra mushroom": "Extra Mushroom",
  "dip": "Dips",
  "dips": "Dips",
  "ks": "Ketchup Sachet",
  "ketchup": "Ketchup Sachet",
  "ketchup sachet": "Ketchup Sachet",
  "w": "Water",
  "water": "Water",
  "cool": "Coolsberg",
  "coolsberg": "Coolsberg",
  "rb": "Redbull",
  "redbull": "Redbull",
  "red bull": "Redbull",
  "coke": "Coke",
  "tu": "Thumbs Up",
  "thumbs up": "Thumbs Up",
  "thums up": "Thumbs Up",
  "d": "Diet Coke",
  "dc": "Diet Coke",
  "d coke": "Diet Coke",
  "diet coke": "Diet Coke",
  "mon": "Monster",
  "monster": "Monster",
  "milk": "Amul Kadai Milk",
  "kadai milk": "Amul Kadai Milk",
  "kadai doodh": "Amul Kadai Milk",
  "amul milk": "Amul Kadai Milk"
};

// Menu price per item, for category-only lines (just "Tea"/"Burger"):
// amount/qty matching exactly one item of that category names it.
const MENU_PRICES = [["Dine-In Combo", 199], ["Burger Combo", 299], ["Pasta Combo", 299], ["Pizza Combo", 499], ["Icecream Combo", 199], ["Jain Pizza", 169], ["Cheese Pizza", 169], ["Corn Pizza", 169], ["Veg Cheese Pizza", 169], ["Paneer Pizza", 199], ["Tandoori Paneer Pizza", 249], ["Paneer Barbeque Pizza", 249], ["Star's Special Pizza", 299], ["Veg Sandwich", 79], ["Veg Toast Sandwich", 89], ["Veg Cheese Toast Sandwich", 99], ["Veg Cheese Grilled Sandwich", 149], ["Tandoori Paneer Sandwich", 159], ["Veg Burger", 69], ["Peri Peri Burger", 79], ["Double Burger", 99], ["Cheese Burger", 99], ["D Cheese Burger", 109], ["Paneer Burger", 149], ["Masala Pasta", 79], ["Cheese Pasta", 99], ["Red Sauce Pasta", 149], ["White Sauce Pasta", 149], ["Pink Sauce Pasta", 149], ["Plain Fries", 99], ["Cheese Fries", 109], ["Peri Peri Fries", 109], ["Peri Peri Cheese Fries", 149], ["Jam Bread", 39], ["Butter Bread", 49], ["Chocolate Bread", 59], ["Garlic Bread", 89], ["Cheese Garlic Bread", 99], ["Plain Maggie", 69], ["Masala Maggie", 79], ["Corn Maggie", 89], ["Cheese Maggie", 99], ["Corn Cheese Maggie", 109], ["Plain Nachos", 69], ["Cheese Nachos", 79], ["Salsa Nachos", 79], ["Peri Peri Nachos", 79], ["Jalapeno Nachos", 79], ["Regular Tea", 20], ["Adrak Tea", 25], ["Elaichi Tea", 25], ["Lemon Tea", 25], ["Chocolate Tea", 30], ["Green Tea", 35], ["Black Coffee", 20], ["Regular Coffee", 30], ["Chocolate Coffee", 35], ["Cold Coffee", 89], ["Chocolate Cold Coffee", 99], ["Cold Coffee Icecream", 149], ["Mint Mojito", 79], ["Lemon Mojito", 79], ["Green Apple Mojito", 79], ["Peach Mojito", 79], ["Strawberry Mojito", 79], ["Blue Lagoon Mojito", 89], ["Lemon Ice Tea", 99], ["Chocolate Ice Tea", 99], ["Strawberry Ice Tea", 99], ["Vanilla Milkshake", 99], ["Chocolate Milkshake", 99], ["Pineapple Milkshake", 99], ["Oreo Milkshake", 99], ["Mango Milkshake", 99], ["Kit Kat Milkshake", 99], ["Strawberry Milkshake", 99], ["Butterscotch Milkshake", 99], ["Kaju Milkshake", 149], ["Oreo Freakshake", 149], ["Kitkat Freakshake", 149], ["Brownie Freakshake", 149], ["Hot Chocolate", 99], ["Brownie", 149], ["Choco Lava Cake", 149], ["Chocolate Brownie", 179], ["Extra Cheese", 49], ["Extra Paneer", 39], ["Extra Mushroom", 39], ["Dips", 39], ["Ketchup Sachet", 2], ["Water", 15], ["Coolsberg", 149], ["Redbull", 149], ["Coke", 30], ["Thumbs Up", 30], ["Diet Coke", 55], ["Monster", 150], ["Amul Kadai Milk", 30]];

// Owner's diary abbreviations, expanded server-side too so a short form
// from the model still records under the full name. Unknown short forms
// (W.S. Pasta, P. Pizza) stay exactly as written - never invented.
function expandItem(raw, amount, qty) {
  let item = String(raw || '').trim().replace(/\s+/g, ' ');
  let suffix = '';
  const checkMatch = item.match(/\s*\(check\)$/i);
  if (checkMatch) { suffix = ' (check)'; item = item.slice(0, checkMatch.index).trim(); }
  // Dotted initials for known abbreviations only: V.T. -> VT, P.P. -> PP,
  // C.G. -> CG, A. Tea -> A Tea. Other dotted forms stay untouched.
  item = item.replace(/^v\.t\.\s*/i, 'VT ').replace(/^p\.p\.\s*/i, 'PP ')
    .replace(/^c\.g\.\s*/i, 'CG ').replace(/^([almvbcd])\.\s*/i, '$1 ');
  const title = s => s.replace(/\b[a-z]/g, c => c.toUpperCase());
  const done = name => ({ item: name + suffix, ambiguous: '' });
  let m;
  // Exact shortcut dictionary first (dots/spaces/case ignored):
  // "W.S. Pasta" -> White Sauce Pasta, "P. Pizza" -> Paneer Pizza.
  const key = item.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();
  if (ITEM_SHORTCUTS[key]) return done(ITEM_SHORTCUTS[key]);
  // Ambiguous alone, decided by line price: PC Combo 299 Pasta / 499
  // Pizza; CB 99 Cheese Burger / 179 Chocolate Brownie.
  const unit = qty > 0 && amount > 0 && amount % qty === 0 ? amount / qty : 0;
  if (key === 'pc combo' && unit) return done(unit >= 400 ? 'Pizza Combo' : 'Pasta Combo');
  if (key === 'cb' && unit) return done(unit >= 150 ? 'Chocolate Brownie' : 'Cheese Burger');
  // Category only written ("Tea", "Burger"): name it only when the
  // unit price matches exactly one menu item of that category.
  const category = { tea:'Tea', coffee:'Coffee', pizza:'Pizza', burger:'Burger',
    sandwich:'Sandwich', pasta:'Pasta', fries:'Fries', bread:'Bread',
    maggie:'Maggie', maggi:'Maggie', nachos:'Nachos', mojito:'Mojito',
    shake:'Milkshake', milkshake:'Milkshake', freakshake:'Freakshake' }[key];
  if (category && unit) {
    const matches = MENU_PRICES.filter(([name, price]) =>
      price === unit && name.toLowerCase().endsWith(category.toLowerCase()));
    if (matches.length === 1) return done(matches[0][0]);
    if (matches.length > 1) {
      return { item: category + suffix,
        ambiguous: 'which ' + category + ', check (' +
          matches.map(([name]) => name).join(' / ') + ' all ' + unit + ')' };
    }
  }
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

// Owner's credit account short forms, expanded server-side too so the
// due always records under the full account name: F = Furniture Shop,
// F2/F3 = Furniture Shop 2/3, Office / Head Office / Lakshmi Dhule
// Office = Lakshmi Dhule Office. Returns '' when the text is not one
// of these accounts.
function expandCreditAccount(raw) {
  const text = String(raw || '').trim().replace(/\s+/g, ' ').replace(/[.\s]+$/, '');
  let m;
  if ((m = text.match(/^f\s*[-#]?\s*(\d+)$/i))) return 'Furniture Shop ' + m[1];
  if (/^f$/i.test(text) || /^furniture\s*shop$/i.test(text)) return 'Furniture Shop';
  if ((m = text.match(/^furniture\s*shop\s*[-#]?\s*(\d+)$/i))) return 'Furniture Shop ' + m[1];
  if (/^(head\s+office|office|lakshmi\s+dhule(\s+office)?)$/i.test(text)) return 'Lakshmi Dhule Office';
  return '';
}

// Find a credit account code inside the payment-side words, for when
// the model left it in paymentText instead of person (for example
// paymentText "F3" or "Head Office" with person "").
function creditAccountIn(text) {
  const words = String(text || '');
  const office = words.match(/\b(head\s+office|lakshmi\s+dhule(?:\s+office)?|office)\b/i);
  if (office) return expandCreditAccount(office[1]);
  const shop = words.match(/\bf\s*[-#]?\s*(\d+)\b/i) || words.match(/\bfurniture\s*shop\s*[-#]?\s*(\d+)?\b/i);
  if (shop) return shop[1] ? 'Furniture Shop ' + shop[1] : 'Furniture Shop';
  if (/(^|[\s,])f([\s,.]|$)/i.test(words)) return 'Furniture Shop';
  return '';
}

// Any readable name on the payment side is a credit account name
// (Bank, Bike, Sushant...), never cash/online/check. Strip payment
// keywords and numbers; whatever words remain are the name.
function creditNameIn(text) {
  const generic = new Set(['paid','on','online','upi','gpay','google','pay','phonepe','paytm','cash','partial','part','half','aadha','adha','credit','udhar','due','pending','check','free','complimentary','cancel','cancelled','canceled','return','returned','rs','rupees','only','total','bill','amount','received','balance','later','tomorrow','today']);
  const words = String(text || '').replace(/[^A-Za-z ]+/g, ' ').split(/\s+/)
    .filter(w => w && !generic.has(w.toLowerCase()));
  if (!words.length) return '';
  return words.map(w => w.length <= 3 && w === w.toUpperCase()
    ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function cleanRows(list) {
  if (!Array.isArray(list)) return [];
  const raw = list.slice(0, 200);
  // The right-side payment note belongs to the whole order group.
  // If the model wrote it on only one row of a group, blank rows of
  // that same group inherit it (and the person name). Rows with their
  // own different note keep it, so merged-order detection still works.
  const groupPayment = new Map(), groupPerson = new Map();
  for (const r of raw) {
    const g = Math.max(1, Math.round(+r.group || 0));
    const pt = String(r.paymentText || '').trim();
    if (pt && !groupPayment.has(g)) groupPayment.set(g, pt);
    const pp = String(r.person || '').trim();
    if (pp && !groupPerson.has(g)) groupPerson.set(g, pp);
  }
  return raw.map((r, i) => {
    let status = String(r.status || '').toLowerCase();
    if (!['cash', 'online', 'credit', 'check', 'partial'].includes(status)) status = 'check';
    const groupNo = Math.max(1, Math.round(+r.group || i + 1));
    const paymentText = String(r.paymentText || '').trim().slice(0, 60);
    const effectivePayment = paymentText || groupPayment.get(groupNo) || '';
    // F / F2 / F3 / Office / Head Office record under the full credit
    // account name. ANY other readable name on the payment side
    // (Bank, Bike, Sushant...) is also a credit name, exactly as
    // written - never cash, never online, never check.
    const person = (expandCreditAccount(r.person) || creditAccountIn(effectivePayment)
      || String(r.person || '').trim() || groupPerson.get(groupNo) || ''
      || creditNameIn(effectivePayment)).slice(0, 60);
    let note = String(r.note || '').trim().slice(0, 120);
    // Payment words come from the payment side only. The note must
    // not create a payment: "No Paid written, credit" contains the
    // word Paid but means the opposite, so strip such phrases first
    // and only fall back to the note when payment side is blank.
    const noteHint = note.toLowerCase()
      .replace(/no paid written[^,]*/g, ' ')
      .replace(/paid amount not written/g, ' ');
    const hint = (effectivePayment ? effectivePayment.toLowerCase() : noteHint);
    const amount = Math.max(0, Math.round(+r.amount || 0));
    let paidAmount = Math.max(0, Math.round(+r.paidAmount || 0));
    let paidMode = ['cash', 'online'].includes(String(r.paidMode || '').toLowerCase())
      ? String(r.paidMode).toLowerCase() : '';
    const onlineWord = /paid\s*on|online|\bon\b|upi|gpay|phonepe|paytm/.test(hint);
    const paidWord = /\bpaid\b|\bcash\b/.test(hint);
    const partialWord = /partial|part\s*paid|half\s*paid|aadha|adha/.test(hint);
    // "Paid 50" on a bigger bill = partial: amount received is written.
    const paidNumber = hint.match(/paid\D{0,12}?(\d{1,6})/) || hint.match(/(\d{1,6})\D{0,6}?paid/);
    if (!paidAmount && paidNumber) paidAmount = Math.round(+paidNumber[1] || 0);
    const partialByAmount = paidWord && paidAmount > 0 && amount > 0 && paidAmount < amount;
    // Owner rules enforced server-side, not left to the model alone:
    // Paid = cash, Paid On = online, any name instead of Paid =
    // credit under that name, no Paid written = credit,
    // Partial Paid = some received, rest due.
    if (partialWord || status === 'partial' || partialByAmount) {
      status = 'partial';
      paidMode = onlineWord ? 'online' : 'cash';
      paidAmount = Math.min(paidAmount, amount);
      if (amount > 0 && paidAmount >= amount) status = paidMode;
      if (!paidAmount && !note.toLowerCase().includes('paid amount not written')) {
        note = note ? note + ', Partial paid, paid amount not written, check'
          : 'Partial paid, paid amount not written, check';
      }
    } else if (onlineWord) { status = 'online'; paidMode = 'online'; paidAmount = amount; }
    else if (paidWord) { status = 'cash'; paidMode = 'cash'; paidAmount = amount; }
    else if (person) { status = 'credit'; paidMode = ''; paidAmount = 0; }
    else if (effectivePayment && !/[A-Za-z]/.test(effectivePayment)) { status = 'check'; paidMode = ''; paidAmount = 0; }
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
    const expanded = expandItem(r.item, amount, Math.min(99, Math.max(1, Math.round(+r.qty || 1))));
    if (expanded.ambiguous && !note.toLowerCase().includes(expanded.ambiguous.toLowerCase().slice(0, 24))) {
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

// Renumber groups 1,2,3... in diary order (model may skip a number,
// e.g. 1,1,3,3 becomes 1,1,2,2). Order of rows never changes.
function renumberGroups(rows) {
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.group)) map.set(r.group, map.size + 1);
    r.group = map.get(r.group);
  }
  return rows;
}

// Evidence that orders were merged into one group: hand-drawn lines were
// counted but every row got the same group, or one group carries two
// different right-side payment notes.
function groupsLookMerged(rows, separatorLines) {
  if (rows.length < 2) return false;
  const groups = new Set(rows.map(r => r.group));
  if (separatorLines >= 1 && groups.size === 1) return true;
  const notesByGroup = new Map();
  for (const r of rows) {
    const note = (r.paymentText || '').trim().toLowerCase();
    if (!note) continue;
    if (!notesByGroup.has(r.group)) notesByGroup.set(r.group, new Set());
    notesByGroup.get(r.group).add(note);
  }
  return [...notesByGroup.values()].some(set => set.size > 1);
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
  // HEIC/HEIF included: phone galleries save these and the browser
  // often cannot decode them, but Gemini reads them directly.
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'].includes(mimeType)) {
    return res.status(400).json({ error: 'Only JPG, PNG, WebP or HEIC photos are allowed.' });
  }

  // gemini-2.5-flash is retired for new keys (Google returns 404).
  // Default to the free-tier model already proven on BillBaato, with
  // fallbacks if Google retires a model again. GEMINI_MODEL overrides.
  const models = /^[a-z0-9.-]+$/i.test(process.env.GEMINI_MODEL || '')
    ? [process.env.GEMINI_MODEL]
    : ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];
  const makeBody = extraText => ({
    contents: [{
      parts: [
        { text: PROMPT + (extraText || '') },
        // Gemini expects camelCase inlineData / mimeType. Snake_case is
        // dropped by Google, so the photo would never reach the model.
        { inlineData: { mimeType, data: image } }
      ]
    }],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 8192,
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
          separatorLines: { type: 'INTEGER' },
          warnings: { type: 'ARRAY', items: { type: 'STRING' } }
        },
        required: ['rows', 'separatorLines', 'warnings']
      }
    }
  });

  // Hard deadline for one page. Without it, model fallbacks plus the
  // unreadable/merged retries could stack up and the phone sat on
  // "Scanning page 2 of 4" with no end. Every Gemini call gets a
  // timeout, and retries only run while enough time is left.
  const deadlineAt = Date.now() + 50000;
  const msLeft = () => deadlineAt - Date.now();

  const runScan = async extraText => {
  let gemini = null;
  let lastStatus = 0;
  let lastDetail = '';
  for (const model of models) {
    if (msLeft() < 8000) {
      return { error: 'This page took too long to scan. Scan this page again.', timeout: true };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(25000, msLeft() - 2000));
    try {
      gemini = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(makeBody(extraText)),
        signal: controller.signal
      });
    } catch (err) {
      clearTimeout(timer);
      if (err && err.name === 'AbortError') {
        return { error: 'This page took too long to scan. Scan this page again.', timeout: true };
      }
      return { error: 'Scan service could not be reached. Try again.' };
    }
    clearTimeout(timer);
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
    return { error: 'Scan service error (' + lastStatus + ').' + detail + ' Check the API key and quota in Google AI Studio.' };
  }
  const data = await gemini.json().catch(() => null);
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  let parsed;
  try { parsed = JSON.parse(text); } catch {
    const start = text.indexOf('{'), end = text.lastIndexOf('}');
    try { parsed = JSON.parse(text.slice(start, end + 1)); } catch {
      return { error: 'unreadable' };
    }
  }
  if (!parsed || !Array.isArray(parsed.rows)) return { error: 'unreadable' };
  return { parsed };
  };

  let first = await runScan('');
  if ((first.error === 'unreadable' || (!first.error && !cleanRows(first.parsed.rows).length)) && msLeft() > 15000) {
    const retry = await runScan('\n\nIMPORTANT: The photo IS a handwritten cafe diary page. Read the main page only, top to bottom, and return every sale line you can see, even if a word is unclear (mark it check). Do not return an empty rows list when handwriting is visible.');
    if (!retry.error && cleanRows(retry.parsed.rows).length) first = retry;
    else if (first.error) first = retry.error && retry.error !== 'unreadable' ? retry : { error: 'Scan result could not be read. Take a clear, straight photo and try again.' };
  }
  if (first.error === 'unreadable') {
    return res.status(502).json({ error: 'Scan result could not be read. Take a clear, straight photo and try again.' });
  }
  if (first.error) return res.status(502).json({ error: first.error });
  let parsed = first.parsed;
  let rows = renumberGroups(cleanRows(parsed.rows));

  // If orders look merged (hand-drawn lines missed), read the page once
  // more with a direct correction, and keep whichever result separates
  // the orders better.
  // Only spend a second reading when there is clearly time for it;
  // otherwise return the first result with the check warning below
  // instead of making the phone wait.
  if (groupsLookMerged(rows, Math.max(0, Math.round(+parsed.separatorLines || 0))) && msLeft() > 20000) {
    const retry = await runScan('\n\nCORRECTION: A previous reading of this same photo merged separate orders into one group. Look again ONLY for the dark hand-drawn horizontal pen lines the owner drew after every order (not the faint printed notebook ruling, not the item-to-price arrows). Count them, set separatorLines to that count, and start a new group number after each such line. Each block between two hand-drawn lines is its own order with its own right-side payment note.');
    if (!retry.error) {
      const retryRows = renumberGroups(cleanRows(retry.parsed.rows));
      const groupCount = list => new Set(list.map(r => r.group)).size;
      if (retryRows.length && groupCount(retryRows) > groupCount(rows)) {
        parsed = retry.parsed;
        rows = retryRows;
      }
    }
  }

  if (!rows.length) return res.status(422).json({ error: 'No items could be read. Take a clear, straight photo in good light.' });
  const warnings = Array.isArray(parsed.warnings) ? parsed.warnings.slice(0, 10).map(w => String(w).slice(0, 160)) : [];
  if (groupsLookMerged(rows, Math.max(0, Math.round(+parsed.separatorLines || 0)))) {
    warnings.push('Order lines were hard to read, check bill numbers in Items.');
  }
  return res.status(200).json({ rows, warnings });
}
