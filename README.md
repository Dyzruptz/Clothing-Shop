# Clothing Shop

Graphic Tees single-store retail landing page. Open this directory in VS Code and use the Explorer (Ctrl+Shift+E) to inspect the project.

## Run locally

Use Node 24. Run `npm ci` then `npm run dev`. Open the URL printed by Vite. Run `npm run build` to create a production bundle. The single shoppable campaign hero leads directly to the catalog. Shoes, prices, inventory, sizes and campaign artwork are illustrative. Confirm the assortment and any resale relationships before launch. The original comparison is archived in concepts.jpg.

## Proposal plan

1. Test the selected landing page on phones and desktops. Ask shoppers to find an item, choose a size and add it to the bag. Record confusion, time to first product and which design best represents the brand.
2. Confirm brand permission, photography, prices, sizing, stock, delivery areas and return rules. Replace all sample data before a public release.
3. Build the selected React + Vite storefront. Link social posts directly to products, provide searchable categories and show size availability before checkout. Measure product views, additions to bag and completed orders with consent.
4. Start with a Fastify TypeScript API and PostgreSQL. Model products, variants, stock movements, orders and order lines for a single merchant. Validate prices server-side, reserve inventory in transactions and make payment callbacks idempotent. Use hosted checkout and verify payments before fulfillment. Give staff role-based access to manage stock and orders.
5. Test mobile load time, keyboard access, reduced motion, concurrent purchases, failed payments, refunds and recovery. Optimize responsive images and cache static assets. Confirm shipping costs and policies in a private pilot.
6. Consider a chatbot after reviewing common support questions. Ground replies in approved policies and live product data, with a human handoff.

## Pitch

Give shoppers a direct path from a Facebook post to a size, price and order. Give staff one place to update availability and track fulfillment. Compare repeated stock questions and order handling time during the pilot against the current process.

The prototype stores wishlist selections in the current browser. Bag contents are temporary. No payments, orders or customer details are collected.

## Landing page checks

- On a desktop, open the cap hotspot. The card should sit beside the plus sign and the photo should stay still. On phones the card opens from the bottom.
- Choose a size and add both cap colors. Check that the bag has two rows, then adjust quantities.
- Save a product, reload and open the wishlist. The product should remain saved.
- Pick Shoes under Shop by category and select a color. Check that its photo and color carry into the product preview.
- Scroll down and back up to check the header. Test the hero arrows, phone swipes, keyboard navigation and reduced motion.
