# Galileo Protocol website

Documentation portal, blog, changelog and roadmap published at https://www.galileoprotocol.io.

It is a separate npm project: run the commands from this folder.

```bash
npm ci
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

`/changelog`, `/roadmap` and `/specifications` are generated from `CHANGELOG.md`, `ROADMAP.md` and
`specifications/` at the root of the repository. Blog articles live in `content/blog/`.

The faucet and gas estimator call the API set in `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).
