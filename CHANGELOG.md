# Changelog

## 1.0.0

First complete version of the store, handed over to QA.

### What it does

- Browse and search products, and see each one in detail (ENG-7, ENG-8).
- Keep a cart that follows current prices and stock (ENG-9).
- Check out as a guest and pay with a simulated payment (ENG-10, ENG-11).
- See the order confirmation and find an order later (ENG-12).
- Manage products and read orders as the admin, at `/admin` (ENG-13).
- Runs on Vercel with a Neon database (ENG-5, ENG-6).

### Known issues

- When identical payment requests arrive at the same instant, more than one can answer 201 instead of 200. There is still only one order.
- Reloading the confirmation page loses it. The order can be found with its number and email.
- If creating a product fails without an answer, trying again can create it twice.
- If two people edit the same product, the last one to save wins, except for stock.

### By design

- Payments are simulated and nothing is delivered.
- An open checkout does not reserve stock.
- Declined payments leave no record.
- There is one admin password and no record of who changed what.
- There are no automated tests yet.
