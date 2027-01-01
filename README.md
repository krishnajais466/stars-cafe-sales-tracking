# Star's Cafe Sales Diary

Private daily sales diary for Star's Cafe.

- Daily sales total, bills, quantity and average bill
- Items with quantity, price, Cash / Online / Credit / Check
- Credit people by name, with balance due and one-tap WhatsApp reminder
- Sales analysis by person and by item
- Saved days, history, CSV and backup download
- Records stay in the phone browser (localStorage)

Diary scan rules: left number = quantity, middle = item, right = price. Paid = Cash. Paid On / On / Online = Online. A person name = Credit for that person. Unclear words stay on Check.

Scan setup (owner only): in Vercel Project Settings > Environment Variables, add GEMINI_API_KEY and SCAN_PIN yourself, then redeploy. Never put the key or PIN in chat, frontend code, or GitHub. The scan route is api/scan.js and checks the PIN on the server.
