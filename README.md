# TeamBFF

Interim sales and marketing test site for BuildersBFF and BFF Flooring.

- BuildersBFF tab: short sales page with test prices of $119 and $239 a month, plus Enterprise. The Enterprise button opens a test "Book a call" form that sends nothing. The other buttons run made-up test orders that appear in the Sales Team demo.
- BFF Flooring tab: short sales page with test prices of $59, $119 and $239 a month, or $590, $1,190 and $2,390 a year. Test orders work the same way.
- LogIn tab: opens a sample login screen. A Rep ID opens only that rep's back office; the Sales Manager's ID, or blank boxes on the regular link, opens everything. On a referral link only that rep's ID works. No password is checked, so it protects nothing. After it comes the demo of the sales commission plan (sales team page and Admin). All data is made up and resets on reload.
- Referral links: `?ref=<rep ID>` on the site address credits that rep on test orders in that browser tab. Nothing is stored or shared between visitors. The address is `SITE` in `affiliate.js`.

## Commission plan, paid on every payment

- Sales Manager (one, over everyone): 10% of every subscription.
- Seller: 15% of their own subscriptions.
- Whoever brought on the seller: 5%, one step up only.
- Two levels of Account Reps: Level 1 (brought on by the Sales Manager) and Level 2 (brought on by a Level 1 rep). Level 2 can't recruit.
- Reps see full profiles of the reps they brought on, except payment details. Those show only to the rep, the Sales Manager and Admin. The demo keeps only the last 4 digits, in memory.
- The Sales Manager sees all information for every Level 1 and Level 2 rep, under each name. Clicking a Level 1 name (Sales Manager page or Admin, Account Reps) opens their information and their Level 2 reps, who open the same way.
- The Sales Manager earns all 30% on a personal sale.
- Free trials and sign-ups pay nothing.
- Charge Back: when a payment is refunded, commission already paid out comes out of each person's next payment. If they owe more than they are due, the rest carries over.
- Annual plans (BFF Flooring only) pay commission on the full year up front, then again at renewal.

Rates are in `RATES` and prices are in `PLANS`, both in `affiliate.js`.
