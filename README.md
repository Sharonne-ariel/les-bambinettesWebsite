# Les Bambinettes

**E-commerce website for a baby and kids fashion boutique.**
Customers browse the catalogue, order online or through WhatsApp, and track their delivery in real time.

🔗 **Live website:** [lesbambinettes.com](https://www.lesbambinettes.com)

> Built during my end-of-degree internship (İME, Feb – May 2026), supervised by a faculty member at Manisa Celal Bayar University. The site is in production and used by real customers.

---

## Screenshots

![Home](screenshots/bambinettes-home.png)

![Catalogue](screenshots/bambinettes-catalogue.png)

![Sales](screenshots/bambinettes-sale.png)

![Order tracking](screenshots/bambinettes-tracking.png)

![Contact](screenshots/bambinettes-contact.png)

---

## Features

- **Product catalogue:** 60+ products, filters by audience (baby, girl, boy) and by sub-category (sets, t-shirts, dresses, shoes…), "New" and "Best seller" badges
- **Sales:** discounted prices shown next to the original price
- **Cart and ordering:** cart with promo codes, order form, and a one-click WhatsApp order button on every product
- **Order tracking:** customers check their delivery status with their order number and phone number
- **Customer accounts:** sign-up and login with NextAuth, passwords hashed with bcrypt
- **Automated emails:** order confirmations sent with Resend
- **Bilingual:** French / English switch
- **Security:** hashed passwords, rate limiting, secure HTTP headers, cookie consent banner
- **Responsive design:** works on desktop and mobile

---

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Lucide icons |
| Backend | Next.js API routes, Supabase (PostgreSQL + Storage) |
| Authentication | NextAuth, bcryptjs |
| Email | Resend |
| Hosting | Vercel, custom domain |

---

## Run locally

```bash
git clone https://github.com/Sharonne-ariel/les-bambinettesWebsite.git
cd les-bambinettesWebsite
npm install
```

Create a `.env.local` file with your own values:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXTAUTH_SECRET=your_secret
NEXTAUTH_URL=http://localhost:3000
RESEND_API_KEY=your_resend_key
```

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

---

## Author

**Sharonne Kabamba Muadi**, Software Engineer (Full-Stack & Mobile)
[GitHub](https://github.com/Sharonne-ariel)
