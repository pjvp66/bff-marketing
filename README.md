# TeamBFF

Interim sales and marketing test site for BuildersBFF and BFF Flooring.

- BuildersBFF tab: short sales page with test prices of $119 (3 active projects), $239 (10) and $359 (Developer, 25) a month, plus Enterprise for more than 25. The Enterprise button opens a test "Book a call" form that sends nothing. The other buttons run made-up test orders that appear in the Sales Team demo.
- BFF Flooring tab: short sales page with test prices of $59, $119, $239 and $359 (Distributor, up to 15 users) a month, or $590, $1,190, $2,390 and $3,590 a year. Test orders work the same way.
- LogIn tab: opens a sample login screen. A Rep ID opens only that rep's back office; the Sales Manager's ID, or blank boxes on the regular link, opens everything. On a referral link only that rep's ID works. No password is checked, so it protects nothing. After it comes the demo of the sales commission plan (sales team page and Admin). All data is made up and resets on reload.
- Referral links: `?ref=<rep ID>` on the site address credits that rep on test orders in that browser tab. Nothing is stored or shared between visitors. The address is `SITE` in `affiliate.js`.

## Commission plan, paid on every payment

- Sales Manager (one, over everyone): 10% of every subscription.
- Seller: 15% of their own subscriptions.
- Whoever brought on the seller: 5%, one step up only.
- Two levels under the Sales Manager: Account Managers (brought on by the Sales Manager) and Account Reps (brought on by an Account Manager). Account Reps can't recruit.
- Account Managers see full profiles of the Account Reps they brought on, except payment details. Those show only to the person paid, the Sales Manager and Admin. The demo keeps only the last 4 digits, in memory.
- The Sales Manager sees all information for every Account Manager and Account Rep, under each name. Clicking an Account Manager's name (Sales Manager page or Admin, Team) opens their information and their Account Reps, who open the same way.
- The Sales Manager earns all 30% on a personal sale.
- Free trials and sign-ups pay nothing.
- Charge Back: when a payment is refunded, commission already paid out comes out of each person's next payment. If they owe more than they are due, the rest carries over.
- Annual plans (BFF Flooring only) pay commission on the full year up front, then again at renewal.

Rates are in `RATES` and prices are in `PLANS`, both in `affiliate.js`.
