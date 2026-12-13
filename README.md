# Voltix

Voltix is a small electronics shopping website that I made using React. You can look at products, add them to the cart, save them in a wishlist, sign up, log in and place an order. There is no backend of its own, so accounts, cart and orders are saved in the browser.

Name: Amarinder Singh
Course: B.E. Computer Science Engineering, Chitkara University
Subject: Front End Engineering

## What you can do on the website

- See trending products and a deal timer on the home page
- Search and filter products by category, brand, price and rating
- Open a product to see its photos, specs and reviews
- Check delivery date by entering a pincode
- Add items to the cart and use a promo code
- Make an account and log in
- Place an order (it is only a demo, no real payment)
- Ask the chatbot for help, like order tracking or shipping info

## What I used in this project

- React (useState, useEffect, useContext, useRef, useMemo, useCallback, lazy and Suspense)
- React Router for the pages
- Vite to run the project
- localStorage to save the cart, wishlist, users and orders
- `fetch` with async/await for the product catalogue and the pincode REST API
- Promises to copy how a server works (payment and stock check)
- Vitest and React Testing Library for tests
- An images array for every product, so the product page can show many photos

## How to run it

First install Node.js, then open the project folder in the terminal and type:

```
npm install
npm run dev
```

After that open the link that comes in the terminal. It is usually http://localhost:5173

To make the final build:

```
npm run build
```

## Folders

- `public/images` - all the product photos
- `src/pages` - Home, Shop, Product, Cart and Login/Signup pages
- `src/components` - Header, Footer, ProductCard, Checkout, Chatbot and others
- `src/context/StoreContext.jsx` - cart, wishlist and user data shared with all pages
- `public/api/products.json` - the list of all products
- `src/lib/api.js` - all network requests
- `src/__tests__` - the tests
- `src/lib/helpers.js` - small helper functions and localStorage code
- `src/lib/server.js` - the fake server code that uses Promises
- `src/lib/chatbot.js` - the replies of the chatbot

## APIs used

| Request | Used for |
|---|---|
| `GET api/products.json` | product catalogue (loading, empty, error and retry states) |
| `GET https://api.postalpincode.in/pincode/{pin}` | delivery check, and city and state autofill at checkout |

## Tests

```
npm test
```

## Deployment

Every push to `main` runs the tests, builds the app and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). In the repository, set **Settings > Pages > Source** to **GitHub Actions** once.

## Promo codes

- `VOLTIX10` gives 10% off
- `WELCOME500` gives 500 rupees off on orders above 5000
- `FREESHIP` gives free shipping

Shipping is free above 1999 rupees, otherwise it is 99 rupees.

## Adding a new product

1. Put the photo inside `public/images`
2. Open `public/api/products.json` and copy any one product
3. Change the id, name, price, stock and other details
4. Write the photo name in the `images` list

## Note

This is a college project so it is not a real shop. The only thing sent out is the pincode you type, which goes to the India Post pincode API. If you clear the browser data, the cart, accounts and orders will be gone.
