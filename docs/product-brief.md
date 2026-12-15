# MEN'S HAIR product brief

## Brand and purpose

Brand line: **Find Your Own Style.**

MEN'S HAIR is a premium, minimal men's-hair platform, initially focused on Seoul and Gyeonggi. It should help visitors explore hairstyles, find real men's salons and designers, learn grooming and hair-care information, and discover products. It should grow from the existing HTML site in small, useful phases.

## Audience

- Men looking for a new style, salon, stylist, product, or hair-care advice.
- Men's salon operators seeking an accurate listing and promotion.
- Begin with Seoul and Gyeonggi; do not imply nationwide coverage before it exists.

## Product areas

- **HOME:** brand introduction, curated style discovery (never described as popular without usage data), approved salon recommendations, a clear product-coming-soon notice, latest magazine, and clear paths to each area.
- **STYLE:** explore styles such as parting perm, down perm, Ivy League, see-through perm, leaf cut, crop cut, and others. Details can include real photos by angle, description, traits, and care guidance. Search and filters use only editorial fields that have been verified.
- **SALON:** region search, salon information, price list, designers, real shop photos, address/location, phone, and hours. Begin with discovery; reservations may come later.
- **PRODUCT:** show real items only after MEN'S HAIR actually offers them for sale and verifies their names, prices, availability, and purchase details. Until then, show an explicit no-products/coming-soon state with no mock listings or purchase controls.
- **MAGAZINE:** trends, styling/care, coloring, perms, scalp care, interviews, and relevant news.
- **MY PAGE:** guest saved styles and recently viewed styles are stored locally on the current device. Sign-in, cross-device sync, saved salons/products, and profile settings are later phases.
- **Salon management:** later phase for owners to update their shop, prices, designers, photos, and notices.
- **Site administration:** later phase for member, salon approval, editorial, product, advertising, reports, and inquiries management.

## Truth and listing policy

- Never invent salons, designers, shop addresses, prices, phone numbers, photos, reviews, approvals, or advertising.
- Do not label an editorial ordering as a popularity ranking unless real usage data supports it. Do not fabricate interviews, trends, hair-type suitability, or image angles.
- Until authentic photographs are available, label illustrations as illustrations. Show only the image angles actually provided; do not generate or duplicate missing views.
- Only salons approved by the site operator may appear in public listings or recommendations.
- Paid placement must be clearly backed by an actual promotion agreement; never fill ad space with invented sponsors.
- If no approved salons exist, show no recommendation cards and display: “현재 등록된 미용실이 없습니다. 새로운 미용실이 등록되면 이곳에서 확인할 수 있습니다.”
- Enforce approval in both the public UI and Supabase SELECT policy; records without an explicit `approved` status remain hidden. Apply the salon-approval migration to Supabase separately from GitHub Pages deployment.
- Salon applications should collect the shop name, contact person, phone, address, description, and inquiry, then remain hidden until an operator approves them.
- Treat existing seed/demo salon records as placeholders, not real businesses. Do not present them as genuine listings.
- The current site has no products for sale. Do not display sample products as inventory, prices, purchase controls, affiliate links, or sponsored placements. Product listings can return only after real sale availability and the associated details are verified.
- Video guides must link to the original YouTube source, avoid unverified creator claims, and provide product-label and scalp-safety guidance for chemical services without inventing universal mix ratios or processing times.

## Design and technology

- Keep category links hidden in a minimal header until the hamburger menu opens a navigation panel with aligned links and original feature illustrations. Use original MEN'S HAIR content and assets rather than another brand's logo or imagery. Keep black, white, ivory, and charcoal with clear modern typography.
- High-quality, authentic hairstyle photography; responsive mobile and desktop layouts; avoid unnecessary decoration. `styles.images` may store `[{ "angle": "front|side|back", "url": "https://..." }]`; missing angles remain absent.
- Existing site starts as a single HTML/CSS/JavaScript page. GitHub stores source; Supabase is intended for data, auth, and images; current public site uses GitHub Pages.
- Do not add a framework or external dependency for a small UI improvement without a clear need.

## Phased roadmap

1. Basic home, style, salon, product, and magazine experiences.
2. Guest style search/filter, local favorites and history, and a shareable salon request card.
3. Populate verified multi-angle photos and editorial tags; apply the style discovery migration.
4. Add Supabase-backed sign-in and cross-device persistence only after privacy and account policies are ready.
5. Add salon application and a protected operator/admin workflow with server-side authorization.
6. Add verified products and salon advertising only with real inventory, agreements, and clear disclosures.

## Autonomous-builder boundaries

The scheduled builder currently may change `index.html` only. It must not pretend that later-phase auth, admin, booking, approval, advertising, or payment features already work. Prefer small reversible UI improvements and accurately represent existing capabilities and data. AI STUDIO has been removed from the public site; its deployed Supabase function requires separate deactivation.
