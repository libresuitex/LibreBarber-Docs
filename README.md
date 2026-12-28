# LibreBarber Docs

Set up [LibreBarber](https://github.com/libresuitex/librebarber) for your barbershop. Pick one guide, follow the pictures and check each step before moving on.

**[Set up my barbershop · Step 1 of 9](https://libresuitex.github.io/LibreBarber-Docs/#online/1)** · [Download the PDF](https://libresuitex.github.io/LibreBarber-Docs/LibreBarber-Manual.pdf) · [Find a fix](https://libresuitex.github.io/LibreBarber-Docs/#help)

| What would you like to do?                  | Start here                                                                       |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| Try a sample booking without a hosting bill | [Windows, Mac or Linux](https://libresuitex.github.io/LibreBarber-Docs/#local/1) |
| Put a new shop online                       | [Netlify and Supabase](https://libresuitex.github.io/LibreBarber-Docs/#online/1) |
| Run a private installation                  | [Docker Compose](https://libresuitex.github.io/LibreBarber-Docs/#docker/1)       |
| Manage your own Linux server                | [Self-hosting](https://libresuitex.github.io/LibreBarber-Docs/#server/1)         |
| Use a different web host                    | [Other Node.js hosts](https://libresuitex.github.io/LibreBarber-Docs/#other/1)   |

**Need a picture?** Open the screenshot below the instructions. Select **Enlarge** for a closer look. The PDF includes 27 walkthrough screenshots and two optional installer examples.

**Setting up Netlify?** Enter your public shop address in [Step 5](https://libresuitex.github.io/LibreBarber-Docs/#online/5). [Step 6](https://libresuitex.github.io/LibreBarber-Docs/#online/6) shows one variable at a time. Use **Jump to a setting** to go straight to a key. The guide reuses your public shop address and Supabase connection details (host and user only) until you reload or close the page. Paste passwords only into their intended private fields.

**New to hosting?** Start with the sample shop. For an online shop, set aside a business email and check hosting, backup and email costs. You’ll need to approve the provider accounts yourself. This browser remembers your step, checkmarks and confirmed setting numbers. A checkmark records what you confirmed in the guide. It does not grant access or switch on bookings.

**Already have a copy?** These instructions use [LibreBarber 9b9f48d](https://github.com/libresuitex/librebarber/tree/9b9f48dff156b8ba07bd399b3ee622e18791f39f) or later. Sync an older fork before setup. Keep a working `DATABASE_URL` and existing owner account. New shops use a private code for first sign-in.

**When do I connect my GitHub copy to Netlify?** In [Step 5](https://libresuitex.github.io/LibreBarber-Docs/#online/5), after you save the app password. For Steps 1–4, you only need GitHub and Supabase.

**Already prepared but no password?** [Continue from your result](https://libresuitex.github.io/LibreBarber-Docs/#online/4/prepared). The database check only shows a status.

**Seeing “Existing installation detected”?** [Check your database in Step 4](https://libresuitex.github.io/LibreBarber-Docs/#online/4) before running any more setup commands. The check leaves your data and passwords unchanged.

Use the database setup file **only on a fresh Supabase project**. Keep passwords, keys and customer details out of this guide and GitHub. Once you can sign in as the owner, [set up your shop](https://github.com/libresuitex/librebarber/blob/main/docs/shop-setup.md). Keep bookings and payments paused until you finish your launch checks.

## Contribute

[Report a confusing step](https://github.com/libresuitex/LibreBarber-Docs/issues) with the guide name, step number and device. Remove personal details from screenshots.

To edit the guide, use Node.js 24. The site is static. For a local preview, run `python -m http.server 8080 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8080/).

```sh
npm ci
npx playwright install chromium
npm run manual
npm test
```

The manual comes from the same steps as the website. Include the updated PDF when changing instructions. The database bundle matches [LibreBarber 9b9f48d](https://github.com/libresuitex/librebarber/tree/9b9f48dff156b8ba07bd399b3ee622e18791f39f). Rebuild with `node scripts/bundle.mjs ../librebarber` using a checkout with that commit. CI checks a disposable Supabase database and browser flows. [Screenshot sources](SCREENSHOTS.md) include public signup pages, provider documentation and a sample shop.

[MIT license](LICENSE) · [Manrope](assets/manrope-license.txt) · [Phosphor](assets/phosphor-license.txt)
