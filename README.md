# Bathiya Tex — Sri Lankan Clothing Boutique Demo

A refined, minimal frontend storefront demo for **Bathiya Tex**, built with **HTML**, **Tailwind CSS**, and **vanilla JavaScript** using a clean local data catalog and organized product imagery.

## Features

- **Home (`index.html`)**
  - Centered transparent logo navbar with hamburger navigation drawer (all screen sizes), live search modal, and shopping bag drawer.
  - 3-slide cross-fade **Hero Carousel** with offer banners, auto-play, swipe, pagination dots, and social media hooks (Facebook, WhatsApp, Instagram).
  - **Shop by Category** editorial cards (**Ladies**, **Teens**, **Kids**, **Babies**) over a full-bleed background.
  - Alternating rhythm of curated product rows (**New Arrivals**, **Popular Picks**, **Limited Time Sales**, **Kids & Boys Everyday Edit**) and full-bleed spotlight banners with burgundy satin ribbon accents.
  - Floating **WhatsApp** quick-chat button.
- **Shop (`shop.html`)**
  - URL-driven category filtering (`?category=ladies|girls|boys|baby`).
  - Collection filters (`New Arrivals`, `Popular Picks`, `On Sale`) and sorting (`Featured`, `Price: Low to High`, `Price: High to Low`, `Name: A–Z`).
- **Product Detail (`product.html`)**
  - Dedicated product page (`?id=...`) with breadcrumb, full image, description, color, size selector, quantity stepper, **Add to Bag**, **Order via WhatsApp**, and **You May Also Like** related items.
- **Demo Checkout (`checkout.html`)**
  - Delivery details form with Sri Lankan district selector.
  - Simulated payment gateway supporting **Card (Demo)**, **Cash on Delivery**, and **Bank Transfer (Demo)**.
  - Live order summary with free islandwide delivery over `LKR 7,500` and confirmation receipt screen (clears the cart in `localStorage`).
- **Persistent Cart**
  - Shopping bag persists across pages using `localStorage`.

## Project Structure

```text
bathiya-tex/
├── index.html          # Boutique homepage
├── shop.html           # Filterable & sortable product catalog
├── product.html        # Dedicated product detail page
├── checkout.html       # Demo checkout & payment gateway
├── css/
│   └── styles.css      # Custom gradients, typography & transitions
├── js/
│   ├── data.js         # Store config, categories & 44 local products
│   ├── main.js         # Shared UI, carousel, search & localStorage bag
│   ├── shop.js         # Catalog filtering & sorting
│   ├── product.js      # Product detail page logic
│   └── checkout.js     # Demo checkout & payment simulation
└── assets/
    └── images/
        ├── logo.png
        ├── decor/      # Transparent satin bow ribbon PNGs
        ├── hero/       # Hero, category & spotlight banners
        ├── ladies/
        ├── girls/
        ├── boys/
        │   ├── shorts/
        │   └── tshirts/
        └── baby/
```

## Running Locally

Serve the root folder with any static HTTP server:

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Then open **http://127.0.0.1:8080** in your browser.

---

*Note: This is a frontend demo — checkout payments are simulated and no real transactions are processed.*
