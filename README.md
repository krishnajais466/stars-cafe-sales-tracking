# Star's Cafe Sales Diary

Private daily sales diary for Star's Cafe.

- Daily sales total, bills, quantity and average bill
- Items with quantity, price, Cash / Online / Credit / Check
- Credit people by name, with balance due and one-tap WhatsApp reminder
- Sales analysis by person and by item
- Saved days, history, CSV and backup download
- Records stay in the phone browser (localStorage)

Diary scan rules: left number = quantity, middle = item, right = price. Paid = Cash. Paid On / On / Online = Online. No Paid written = Credit (a person name means that person's credit; no name means credit with name to add). Partial Paid = some amount received, the rest stays due as credit. Unclear words stay on Check.

Credit account short forms on the payment side record under the full name: F = Furniture Shop, F2 = Furniture Shop 2, F3 = Furniture Shop 3 (same pattern for any number), and Office / Head Office / Lakshmi Dhule Office all record as Lakshmi Dhule Office.

Item abbreviations expand to full names: M = Masala (M Pasta = Masala Pasta), VT = Veg Toast (VT Sandwich = Veg Toast Sandwich), A = Adrak (A Tea = Adrak Tea), PP = Peri Peri (PP Fries = Peri Peri Fries), C = Coffee / Cold / Cheese by item (C Coffee = Cold Coffee, C Pasta = Cheese Pasta, C.G. Bread = Cheese Garlic Bread), L = Lemon (L Tea = Lemon Tea), V = Veg, D = Diet Coke, B = Black (B Tea = Black Tea, B Coffee = Black Coffee), Milk = Amul Kadai Milk. Unknown short forms stay as written.

Scan setup (owner only): in Vercel Project Settings > Environment Variables, add GEMINI_API_KEY and SCAN_PIN yourself, then redeploy. Never put the key or PIN in chat, frontend code, or GitHub. The scan route is api/scan.js and checks the PIN on the server.
