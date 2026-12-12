# PixelForge IPv6 — Web wrapper (planned)

This sibling directory is reserved for the **Vite + TypeScript** wrapper that
embeds the Rive screens with `@rive-app/canvas`.

Planned layout:

```text
web/
  package.json
  vite.config.ts
  index.html
  src/
    main.ts
    styles.css
  public/
    rive/
      pixelforge-ipv6.riv   <- compiled by the Rive CLI
```

The Rive source project stays isolated in `../pixelforge-ipv6/`. Keeping the
web app outside that folder prevents Vite's `node_modules/`, `dist/` and asset
writes from triggering Rive CLI rebuilds.

Export command, run from `../pixelforge-ipv6/`:

```powershell
rive . --publish=local --output-dir=../web/public/rive
```

The compiled artifact currently contains `Screen1_NAT` only, with its
`SM_Main` state machine (`isIPv6`, `sendPacket`). Screens 2–5 are appended to
the same `.riv` as they are built; each artboard will expose exactly one state
machine named `SM_Main`.
