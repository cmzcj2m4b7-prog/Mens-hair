# MEN'S HAIR product brief

## Brand and purpose

Brand line: **Find Your Own Style.**

MEN'S HAIR is a premium, minimal men's-hair platform, initially focused on Seoul and Gyeonggi. It should help visitors explore hairstyles, find real men's salons and designers, learn grooming and hair-care information, and discover products. It should grow from the existing HTML site in small, useful phases.

## Audience

- Men looking for a new style, salon, stylist, product, or hair-care advice.
- Men's salon operators seeking an accurate listing and promotion.
- Begin with Seoul and Gyeonggi; do not imply nationwide coverage before it exists.

## Product areas

- **HOME:** brand introduction, popular styles, approved salon recommendations, a clear product-coming-soon notice, latest magazine, and clear paths to each area.
- **STYLE:** explore styles such as parting perm, down perm, Ivy League, see-through perm, leaf cut, crop cut, and others. Details can include real photos, description, traits, and care guidance.
- **SALON:** region search, salon information, price list, designers, real shop photos, address/location, phone, and hours. Begin with discovery; reservations may come later.
- **PRODUCT:** show real items only after MEN'S HAIR actually offers them for sale and verifies their names, prices, availability, and purchase details. Until then, show an explicit no-products/coming-soon state with no mock listings or purchase controls.
- **MAGAZINE:** trends, styling/care, coloring, perms, scalp care, interviews, and relevant news.
- **MEMBERS / MY PAGE:** Kakao, Google, Apple, and email/password sign-in; username/password accounts; required profile completion (name, phone, city/province and district) and terms/privacy consent. Guests may browse only. Favorites, profile editing, and account deletion are not yet available.
- **Salon management:** later phase for owners to update their shop, prices, designers, photos, and notices.
- **Site administration:** later phase for member, salon approval, editorial, product, advertising, reports, and inquiries management.

## Truth and listing policy

- Never invent salons, designers, shop addresses, prices, phone numbers, photos, reviews, approvals, or advertising.
- Only salons approved by the site operator may appear in public listings or recommendations.
- Paid placement must be clearly backed by an actual promotion agreement; never fill ad space with invented sponsors.
- If no approved salons exist, show no recommendation cards and display: “현재 등록된 미용실이 없습니다. 새로운 미용실이 등록되면 이곳에서 확인할 수 있습니다.”
- Enforce approval in both the public UI and Supabase SELECT policy; records without an explicit `approved` status remain hidden. Apply the salon-approval migration to Supabase separately from GitHub Pages deployment.
- Salon applications should collect the shop name, contact person, phone, address, description, and inquiry, then remain hidden until an operator approves them.
- Treat existing seed/demo salon records as placeholders, not real businesses. Do not present them as genuine listings.
- The current site has no products for sale. Do not display sample products as inventory, prices, purchase controls, affiliate links, or sponsored placements. Product listings can return only after real sale availability and the associated details are verified.
- Authentication uses Supabase Auth. A username is resolved to its private email only inside the `username-login` Edge Function; never expose the service-role key or a username-to-email lookup to the browser. Member profile rows must remain protected by owner-only RLS.
- The site collects only a city/province and district, not a street or detailed address. Phone numbers are contact information and are not verified by SMS. Guests have read-only access and do not receive anonymous accounts.
- Terms and privacy text in the site is an original operational draft, not copied from another site and not ready to serve as legal advice. Confirm the service operator, retention rules, Supabase processing terms/region, and final Korean legal wording before public signup.
- Video guides must link to the original YouTube source, avoid unverified creator claims, and provide product-label and scalp-safety guidance for chemical services without inventing universal mix ratios or processing times.

## Design and technology

- Keep category links hidden in a minimal header until the hamburger menu opens a navigation panel with aligned links and original feature illustrations. Use original MEN'S HAIR content and assets rather than another brand's logo or imagery. Keep black, white, ivory, and charcoal with clear modern typography.
- High-quality, authentic hairstyle photography; responsive mobile and desktop layouts; avoid unnecessary decoration.
- Existing site starts as a single HTML/CSS/JavaScript page. GitHub stores source; Supabase is intended for data, auth, and images; current public site uses GitHub Pages.
- Do not add a framework or external dependency for a small UI improvement without a clear need.

## Phased roadmap

1. Basic home, style, salon, product, and magazine experiences.
2. Connect Supabase data and authentication; configure social providers and persistent sign-in.
3. Add favorites, profile management/account deletion, search/filter, and salon details.
4. Add salon-owner and site-admin workflows, including salon review/approval.
5. Add salon advertising, affiliate products, banners, and paid placement with clear disclosure.

## Autonomous-builder boundaries

The scheduled builder currently may change `index.html` only. It must not claim authentication is live until the database migration, username-login function, Supabase redirect URLs, and social-provider credentials are configured. Favorites, profile editing/deletion, admin, booking, salon approval, advertising, and payment workflows are not implemented. Prefer small reversible UI improvements and accurately represent existing capabilities and data.
