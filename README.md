# Smarudya Cloud Portfolio Hub

One page that presents ten public .NET and Azure labs as a single story: **Pack A** takes one cloud service through build, ship, provision, operate and AI; **Pack B** applies that baseline to identity, tenancy, payments, data residency and a platform golden path.

**Live site:** https://smarudya.github.io/cloud-portfolio-hub/

## The ten labs

| Pack | Stage | Repository |
| --- | --- | --- |
| A · Cloud delivery | Build | [azure-orders-microservice](https://github.com/smarudya/azure-orders-microservice) |
| A · Cloud delivery | Ship | [dotnet-aci-k8s-lab](https://github.com/smarudya/dotnet-aci-k8s-lab) |
| A · Cloud delivery | Provision | [iac-azure-bicep-terraform](https://github.com/smarudya/iac-azure-bicep-terraform) |
| A · Cloud delivery | Operate | [cloud-observability-demo](https://github.com/smarudya/cloud-observability-demo) |
| A · Cloud delivery | Augment | [ai-assist-api-azure](https://github.com/smarudya/ai-assist-api-azure) |
| B · Institutional | Identity | [entra-oidc-secure-api](https://github.com/smarudya/entra-oidc-secure-api) |
| B · Institutional | Tenancy | [multi-tenant-saas-dotnet](https://github.com/smarudya/multi-tenant-saas-dotnet) |
| B · Institutional | Money movement | [event-payments-saga](https://github.com/smarudya/event-payments-saga) |
| B · Institutional | Residency | [gdpr-data-residency-lab](https://github.com/smarudya/gdpr-data-residency-lab) |
| B · Institutional | Platform | [platform-golden-path](https://github.com/smarudya/platform-golden-path) |

## Run locally

Requires Node.js 20 or later.

```powershell
npm ci
npm run dev       # http://localhost:5173
npm run build     # typecheck + production build to dist/
npm run preview   # serve dist/
```

## Edit the content

All lab content lives in [`public/data/projects.json`](public/data/projects.json): packs, tags, value propositions, architecture signals, stacks and cross-pack threads. The hero copy is in `index.html`. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the design and decisions.

## Deploy with GitHub Pages

The workflow in `.github/workflows/pages.yml` builds every pull request and deploys every push to `main`.

One-time setup (already done for this repo):

1. **Settings → Pages → Build and deployment → Source: GitHub Actions**, or
   `gh api -X POST repos/smarudya/cloud-portfolio-hub/pages -f build_type=workflow`
2. Merge to `main`. The site appears at `https://smarudya.github.io/cloud-portfolio-hub/`.

## Pin it on your GitHub profile

1. Open https://github.com/smarudya and choose **Customize your pins**.
2. Pin `cloud-portfolio-hub` first, then up to five labs. A suggested set: `azure-orders-microservice`, `iac-azure-bicep-terraform`, `event-payments-saga`, `gdpr-data-residency-lab`, `platform-golden-path`.
3. Set the repository **Website** to the Pages URL so the pin links straight to the page:
   `gh repo edit smarudya/cloud-portfolio-hub --homepage https://smarudya.github.io/cloud-portfolio-hub/`
4. Optional: add the Pages URL to your profile README and LinkedIn Featured section.

## Scope

These are personal portfolio labs. They demonstrate patterns and run locally or in a personal subscription. They are not client work and make no claim of production use or customer outcomes.

## License

[MIT](LICENSE)
