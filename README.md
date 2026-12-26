# Royal Mail Size & Rate Finder (UK)

An offline-first UK Royal Mail dimension and weight checker for Letters (5 mm slot), Large Letters (25 mm slot), Small Parcels and Medium Parcels, paired with 2026 UK inland postage rates.

> **Beta (`v001 · Beta`) · Region: United Kingdom (`GB`)**
> Interface language is currently `en` (en-GB). Designed for local calculation reference only — not official postal, legal, or tax advice.

- **Public directory**: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)
- **Live site**: [https://peterkuo.github.io/uk-royalmail-size/](https://peterkuo.github.io/uk-royalmail-size/)

## Features

- **Automatic side sorting**: Enter length, width and thickness in cm in any order; dimensions are sorted `L ≥ W ≥ D` automatically.
- **Bottleneck diagnosis**: Shows exactly which dimension or weight limit pushed an item up from a cheaper tier (e.g. 5 mm Letter slot vs 25 mm Large Letter slot).
- **Post Office & Online rates (2026)**: Compares Post Office / Stamp rates against Online (Click & Drop) rates, including 1st Class, 2nd Class, Tracked 24 and Tracked 48 (including the 1 kg Online Tracked Large Letter allowance).
- **100% local & offline**: No tracking of inputs, no uploads, works offline and as a single portable `offline.html` file (`Ctrl+S` / `⌘S`).

## Tariff sources & disclaimer

- Based on Royal Mail UK inland size/weight thresholds and 2026 public tariffs effective **7 April 2026** (Letters & Large Letters) and **5 October 2026** (Parcels & Tracked 24/48).
- For local calculation reference only; always confirm final weight, slot clearance and live rates at `royalmail.com` or a Post Office counter.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/uk-royalmail-size/`. It excludes URL parameters, fragments, user dimensions, weights and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy; use **? → Check for updates and install** inside the installed app.

To keep a fixed copy, press `Ctrl+S` / `⌘S` or open **? → Download offline HTML**.

## Development

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
