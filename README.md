# Star's Cafe Sales Diary

Private daily sales diary for Star's Cafe.

- Daily sales total, bills, quantity and average bill
- Items with quantity, price, Cash / Online / Credit / Check
- Credit people by name, with balance due and one-tap WhatsApp reminder
- Sales analysis by person and by item
- Saved days, history, CSV and backup download
- Records stay in the device browser (localStorage) and sync to Firebase after login

Diary scan rules: left number = quantity, middle = item, right = price. Paid = Cash. Paid On / On / Online = Online. Any name written on the payment side instead of Paid (Bank, Bike, Sushant, F3, Office) = Credit under that exact name, never Cash/Online/Check. No Paid written = Credit (no name means credit with name to add). Paid/Paid On with a name means that person paid. Partial Paid = some amount received, the rest stays due as credit. Paid 50 = partial paid Cash, Paid 50 On / Partial Paid On = partial paid Online; in Items a Partial bill shows Paid Amount plus a Cash/Online Paid mode selector, and the paid part counts in that mode while the remaining due counts as Credit under the person. Check is only for truly unreadable writing. The payment note applies to the whole order group. A crossed-out word (pen line through it) is cancelled and ignored completely - for example "Paid" with "on" crossed out is Cash; an underline below a word is only emphasis and the word still counts. Each right-side note belongs only to the order group at the same height between the same separator lines - notes must never swap or shift to the group above or below.

Credit account short forms on the payment side record under the full name: F = Furniture Shop, F2 = Furniture Shop 2, F3 = Furniture Shop 3 (same pattern for any number), and Office / Head Office / Lakshmi Dhule Office all record as Lakshmi Dhule Office.

Item abbreviations expand to full names: M = Masala (M Pasta = Masala Pasta), VT = Veg Toast (VT Sandwich = Veg Toast Sandwich), A = Adrak (A Tea = Adrak Tea), PP = Peri Peri (PP Fries = Peri Peri Fries), C = Coffee / Cold / Cheese by item (C Coffee = Cold Coffee, C Pasta = Cheese Pasta, C.G. Bread = Cheese Garlic Bread), L = Lemon (L Tea = Lemon Tea), V = Veg, D = Diet Coke, B = Black (B Tea = Black Tea, B Coffee = Black Coffee), Milk = Amul Kadai Milk. Unknown short forms stay as written.

Scan setup (owner only): in Vercel Project Settings > Environment Variables, add GEMINI_API_KEY and SCAN_PIN yourself, then redeploy. Never put the key or PIN in chat, frontend code, or GitHub. The scan route is api/scan.js and checks the PIN on the server.

## Diary item shortcuts (whole menu)

Pattern from the owner's confirmed shortcuts: flavour initial(s) + category word (M Pasta = Masala Pasta, VT Sandwich = Veg Toast Sandwich, PP Fries = Peri Peri Fries, A Tea = Adrak Tea, C Pasta = Cheese Pasta, C Coffee = Cold Coffee, L Tea = Lemon Tea, V Burger = Veg Burger, B Tea/B Coffee = Black, D = Diet Coke, Milk = Amul Kadai Milk). Ch = Chocolate, St = Strawberry, Cn = Corn (C already means Cheese). Dots are optional: W.S. Pasta and WS Pasta both work.

- Combos: DI Combo = Dine-In, BC Combo = Burger, Pasta Combo, Pizza Combo, IC Combo = Icecream. PC Combo by price: 299 Pasta, 499 Pizza.
- Pizza: J Jain, C Cheese, Cn Corn, VC Veg Cheese, P Paneer, TP Tandoori Paneer, PB Paneer Barbeque, SS/Spl Star's Special.
- Sandwich: V Veg, VT Veg Toast, VCT Veg Cheese Toast, VCG Veg Cheese Grilled, TP Tandoori Paneer.
- Burger: V Veg, PP Peri Peri, Db Double, C Cheese, DC D Cheese, P Paneer.
- Pasta: M Masala, C Cheese, RS Red Sauce, WS White Sauce, PS Pink Sauce.
- Fries: P Plain, C Cheese, PP Peri Peri, PPC Peri Peri Cheese.
- Bread: J Jam, Bu Butter, Ch Chocolate, G Garlic, CG Cheese Garlic.
- Maggie: P Plain, M Masala, Cn Corn, C Cheese, CC Corn Cheese.
- Nachos: P Plain, C Cheese, S Salsa, PP Peri Peri, J Jalapeno.
- Tea: R Regular, A Adrak, E Elaichi, L Lemon, Ch Chocolate, G Green.
- Coffee: B Black, R Regular, Ch Chocolate, C Cold, ChC Chocolate Cold, CCI Cold Coffee Icecream.
- Mojito: Mi Mint, L Lemon, GA Green Apple, Pe/P Peach, St Strawberry, BL Blue Lagoon.
- Ice Tea: LIT Lemon, ChIT Chocolate, StIT Strawberry.
- Milkshake (Shake also works): Va Vanilla, Ch Chocolate, Pi/P Pineapple, O Oreo, Ma Mango, KK Kit Kat, St Strawberry, BS Butterscotch, Ka Kaju.
- Freakshake (Freak also works): O Oreo, KK Kitkat, Br Brownie.
- Dessert: HC Hot Chocolate, Br Brownie, CLC Choco Lava Cake, Ch Brownie Chocolate Brownie.
- Add-Ons: EC Extra Cheese, EP Extra Paneer, EM Extra Mushroom, Dip Dips, KS/Ketchup Ketchup Sachet.
- Drinks: W Water, Cool Coolsberg, RB Redbull, Coke, TU Thumbs Up, D/DC Diet Coke, Mon Monster.
- Single letters P/J/S/G/R/O mean different flavours per category; the category word decides (P Pizza = Paneer, P Fries = Plain, P Mojito = Peach). A single letter alone is not expanded, except D, W and Milk.
- Category only written (just "Tea" or "Burger"): the scan matches amount/qty to menu prices and names the item only if exactly one menu item has that price; if the price is shared (Tea 25, Burger 99) it stays on Check with the options in the note.

## Date analysis, PDF and Credit page

- Analysis has a date picker (plus Today / Yesterday) to see any particular date's hisaab, with previous-day comparison and last 7 saved days summary.
- Download PDF makes that date's hisaab PDF on the phone. Send on WhatsApp shares the PDF through the phone share screen (choose WhatsApp); if file sharing is not supported, the PDF downloads and WhatsApp opens with a text summary to attach it.
- Credit is its own page in the bottom menu: total due, balance by person, WhatsApp reminder, add credit person and payments received. Analysis no longer carries the credit reminder section.
- History suggests a fresh backup when the last backup is missing or more than 7 days old.

## Multiple pages, homepage totals and date-first report

- After the first diary page is added (camera or gallery), an Add More Pages box stays visible with Add Page: Camera and Add Pages: Gallery. New pages are added to the old pages, never replace them (up to 10 pages).
- The preview shows one big page with left and right arrows and a Page x of n counter, plus a 2 by 2 thumbnail grid below. Tap a thumbnail or an arrow to check any page; Remove This Page removes only the page on screen.
- Homepage top summary shows Cash collected, Online received and Credit today for the current day, above the total credit due line, with top item today and yesterday comparison when a saved yesterday exists.
- In Analysis, Download PDF and Send on WhatsApp options appear only after a date is selected (date picker, Today or Yesterday). Before that, a hint says to select a date first.

## Serial page order

- Pages scan strictly in the serial they were added (Page 1 first, then Page 2, and so on), one page at a time.
- Items arrange in that same serial: all Page 1 bills first, then Page 2 bills, with bill numbers continuing across pages. Each order box shows its page, for example "Bill 3 · Page 2".
- The PDF hisaab lists bills in the same serial order. Nothing is re-sorted.

## Gallery photo reading (HEIC / permission)

- Chosen diary photos are copied into memory immediately, while gallery permission is fresh, so scan cannot fail later with "file could not be read / permission" errors.
- The real photo format is detected from the file bytes, so HEIC/HEIF gallery photos with a wrong or empty type are recognised.
- HEIC/HEIF photos are sent to the scan service as original bytes (the browser often cannot decode them; Gemini reads them directly). Their preview shows a "Diary photo added" placeholder instead of a broken image.

## PIN typing screen and stuck scan fix

- The owner scan PIN is now written in an inline PIN box on the Diary Scan card. No popup prompt opens, so the phone keyboard cannot stay stuck on a typing screen. Add to Today / Replace Today is also chosen with inline buttons before scanning, not a popup.
- Every scan page has a time limit on the phone and on the server. If one page takes too long, that page is skipped with a clear message and the next page starts, so scanning can never sit stuck on "page 2 of 4" forever.
- While scanning, a progress box shows the current page, pages done and seconds taken, with a Cancel Scan button. Cancelling keeps pages already finished in Items.
- Photo decode on the phone also has a time limit with a fallback, and uploads are slightly smaller so pages scan faster on mobile data.

## Credit person page (tap a name)

- In Credit, tap any name (for example Bike or Bank) to open that person's own page.
- The page shows every credit entry for that name date-wise, newest date first, with bill number, quantity, item and due amount. Partial bills show bill amount, paid amount, paid mode (Cash/Online) and due. Payments received also appear on their date, so the balance reconciles.
- Total credit, payments received and balance due are summarised at the top, and a sticky total balance bar stays at the bottom of the page.
- A small WhatsApp reminder is ready for every person. The message can be customised per person and saved; {name} and {amount} fill automatically with the person's name and current balance. The WhatsApp number is written inline on the page, no popup.
- Payment received can also be added from the person's page. Credit with no name written opens the same date-wise page without a reminder.

## Daily cash collected entry (separate Cash page)

- Cash has its own page in the bottom menu (Home, Items, Cash, Credit, Analysis, History). The cash entry is not on the homepage any more.
- On the Cash page choose Today, Yesterday or any custom date, write how much cash was actually collected that day, and tap Save Cash Entry. The amount box clears after saving, and also starts clear when the date changes; the saved amount shows in the summary below.
- The entry saves per date and syncs after login. Saving again on the same date updates that date's amount. A wrong entry can be deleted for the selected date.
- The summary shows the saved amount with diary cash for that date and the difference (matches / more / less). A small difference up to ₹50 is noted as possibly coins kept aside.
- Cash collected history on the same page lists every entry date-wise, newest first, with diary cash and difference. Tap a date to open it above. Selected date, month total (month of the selected date), all-entries total and days with entry are shown.
- History rows show the cash collected entry, the PDF hisaab includes the actual cash collected line, backup download includes cash entries, and Delete Data removes them.

## Firebase login sync (phone + iPad)

- Login is compulsory to enter: the site starts locked and only the login card shows until Google or email + password login (Create Account first time) is done. No diary page, summary, cash, credit or history opens before login. Logout locks the diary again.
- Same login on phone and iPad shows the same hisaab. Saved days, credit payments, credit people (with custom reminders) and daily cash entries sync to Firestore under `users/{uid}/days/{date}` and `users/{uid}/meta/...`.
- Firestore rules must allow only the owner: `match /users/{userId}/{document=**} { allow read, write: if request.auth != null && request.auth.uid == userId; }`
- Authentication authorized domains must include `stars-cafe-sales-tracking.vercel.app`.
- First login merges device data with account data (newer saved day wins per date; payments and people are combined), then uploads. After that, every Save Day / payment / cash entry syncs automatically, and changes from the other device appear live.
- The scan PIN is never synced. Unsaved item edits sync only after Save Day.

## Login first, remember me, history date and refresh fix

- Login is compulsory at entry (see above): Google login and email + password login both work on the login card, with Create Account, Forgot Password (reset email) and Remember me options. After login the diary opens; the login card then shows the account, Sync Now and Logout on Home.
- Remember me is ON by default: login stays saved on that device and the email is prefilled next time. Turning it off keeps login only for that tab session. Persistence is applied before every login attempt, and the site CSP/referrer headers allow the Google/Firebase login frames and endpoints, which fixes the `auth/internal-error` popup failure. If Google still fails, the message tells exactly what to check in Firebase (Google ON with support email, authorized domain) and email login still works.
- History has an "Open a previous day" date picker with Today / Yesterday buttons and a custom date. It shows that date's total, bills, quantity and Cash/Online/Credit, and Open This Day's Bills loads those bills into Items.
- Refresh no longer clears the page: current items, sales date, analysis date and open page autosave as a draft on the device and are restored on reopen, even before Save Day. Saved days remain in History; Delete Data also clears the draft.

## Cash history recent 10 days, month-wise history and owner email allowlist

- Cash page date buttons are Today, Yesterday and Select Date (any custom date). Saving clears the amount box; the saved amount and diary-cash difference show below.
- Cash collected history below the entry first shows the recent 10 days. If there are more entries, Show More opens the whole cash collected history separated month-wise, with each month total and days count, and date-wise rows inside every month. Show Less returns to recent 10 days. Tapping any date still opens it in the entry above.
- Only Krishna's two allowed emails can enter: `krishnajaiswal.dev@gmail.com` and `krishnajais4666@gmail.com`. Google login with any other email is rejected and logged out; email login, Create Account and Forgot Password also check the allowlist first. The diary stays locked for every other login.
- Layout overlap fix: bottom menu, sticky Save Day / credit total bars, summary boxes, stat boxes, cash rows and month heads now shrink and wrap safely on small phones, with extra bottom space so the fixed bottom menu does not cover content.

## iPad cash date overlap fix

- The Cash page date and cash amount fields now use shrink-safe equal columns, so the iPad Safari date field stays inside its own box and does not overlap the Cash collected amount field.

## Cash date selector and Analysis WhatsApp summary maker

- Cash page: the Day Before Yesterday button is removed. Date buttons are now Today, Yesterday and Select Date. Select Date opens the date picker; choose any date to see that day's cash collected, diary cash and difference, and to make or update that date's entry. Saving still clears the amount box.
- Analysis has a Summary maker for the selected date (Today, Yesterday or any custom date, as before). After a date is selected, a ready summary preview shows that day's total sales, bills, quantity, average bill, diary cash, actual cash collected entry with difference, online received, credit today with credit-by-name list, Check amount if any, and top 5 items.
- Send Summary on WhatsApp opens WhatsApp with only that summary text ready; choose the chat and tap Send. Copy Summary copies the same text. Download PDF and Send PDF on WhatsApp remain for the full order-wise hisaab PDF.

## New Day reset

- Home and Items have a clear New Day button. Tapping it asks for confirmation in English before anything is cleared.
- If current bills are unsaved, the warning offers Save Day First or Clear Anyway. Cancel keeps everything on screen.
- After confirmation, the date becomes today, current Items/bills and selected scan pages clear, and current-day Home/Analysis totals reset to zero, ready to scan the new diary pages.
- Saved history, credit hisaab, payments, credit people and cash entries are not deleted. A saved day for today remains in History and can be opened again from there.
- After login, a small current-state reset marker syncs through Firestore `users/{uid}/meta/current`, so the other device clears only its older current draft. Newer edits made on that device after the reset are kept. The scan PIN still never syncs.
