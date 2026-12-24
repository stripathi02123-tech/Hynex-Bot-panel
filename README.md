# Hynexcloud Bot Panel

A self-hosted Discord bot hosting panel, based on [Mechon](https://github.com/jub0t/Mechon) and maintained under its [MIT license](LICENSE).

<div align="center">
<table width="100%">
  <tr>
    <td align="left" width="120">
      <img src="assets/hynexcloud-mark.svg" alt="Hynexcloud Bot Panel" width="100" />
    </td>
    <td>
      <h1>Hynexcloud Bot Panel</h1>
      <h3>Start your own bot hosting company. A self-hosted panel that runs every Discord bot in its own sandbox.</h3>
    </td>
  </tr>
</table>

<img src="assets/screens/overview.png" alt="The Hynexcloud Bot Panel dashboard: bots by state, memory in use, deploys and node capacity" width="100%" />

<p align="center">
  <img src="https://img.shields.io/badge/Status-Preview-F59E0B?style=flat-square&labelColor=212123" alt="Status: preview" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2563EB?style=flat-square&labelColor=212123" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Built%20with-Go-2563EB?style=flat-square&logo=go&logoColor=F8F8F8&labelColor=212123" alt="Built with Go" />
  <img src="https://img.shields.io/badge/Runs%20on-Linux-2563EB?style=flat-square&logo=linux&logoColor=F8F8F8&labelColor=212123" alt="Runs on Linux" />
  <a href="https://github.com/stripathi02123-tech/Hynex-Bot-panel/stargazers"><img src="https://img.shields.io/github/stars/stripathi02123-tech/Hynex-Bot-panel?style=flat-square&logo=github&logoColor=F8F8F8&label=Stars&labelColor=212123&color=2563EB" alt="GitHub stars" /></a>
</p>

</div>

## About

Hynexcloud Bot Panel is Pterodactyl for bots. Install it on your servers, define the plans you sell, and your customers get a clean panel to deploy their bots, watch the logs and hit restart. You keep the servers, the customers and the money.

Every bot runs in its own locked-down container as its own Linux user, with memory, CPU, process and disk limits the kernel enforces. One customer's bot cannot read another's token, touch their files or starve their neighbours.

## Highlights

- 🔒 **A sandbox per bot.** Read-only filesystem, no capabilities, no route to other bots or your private network.
- 🧾 **Plans and quotas.** Sell pools of bots, memory, CPU and disk, with per-customer overrides when you need them.
- 🚀 **Deploy any way.** discord.js, discord.py and Bun templates. Upload a folder, deploy from git, or ship from CI.
- 📟 **Live console and metrics.** Logs as they happen, usage per bot, capacity per server.
- 💳 **Plugs into your billing.** An API and signed webhooks for Paymenter, WHMCS or Stripe. No cut, no lock-in.
- 📦 **Two binaries.** The panel with Postgres, and one agent per server next to Docker. Nodes dial out, so no ports to open.

## Screenshots

The screenshots show illustrative demo data.

<table>
  <tr>
    <td width="50%"><img src="assets/screens/console.png" alt="A bot's live console with memory, CPU and disk usage" /><p align="center"><sub>Live console and usage for every bot</sub></p></td>
    <td width="50%"><img src="assets/screens/deploys.png" alt="Deploy history with a rollback" /><p align="center"><sub>Deploys by upload, git or API, with rollback</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screens/new-bot.png" alt="Creating a bot from a template" /><p align="center"><sub>Pick a template and a size, paste the token</sub></p></td>
    <td width="50%"><img src="assets/screens/bots-light.png" alt="The bot list in the light theme" /><p align="center"><sub>Every bot at a glance, dark or light</sub></p></td>
  </tr>
</table>

## The math

One [Hetzner AX41](https://www.hetzner.com/dedicated-rootserver/?drives=nvme) costs **about $65 a month**: 6 cores, 64 GB of RAM, 2× 512 GB NVMe. Keep 4 GB for the system and you have about 60 GB to sell. Bots mostly wait on the network, so memory runs out first.

| Plan (example price) | Per bot | Bots per server | Revenue / month | Profit / month |
|---|---|---|---|---|
| Starter · $1.50 | 256 MB, ¼ core, 1 GB disk | 240 | $360 | **$295** |
| Standard · $2.50 | 512 MB, ½ core, 2 GB disk | 120 | $300 | **$235** |
| Pro · $4.50 | 1 GB, 1 core, 5 GB disk | 60 | $270 | **$205** |

A server pays for itself at about 26 Standard customers. Taxes, payment fees and support are yours to add.

## Get started

Running it on a server: follow the [install guide](docs/install.md). Trying it locally needs Go, Node with pnpm, and Postgres:

```bash
git clone https://github.com/stripathi02123-tech/Hynex-Bot-panel.git && cd Hynex-Bot-panel
createdb hynexcloud_dev && make web && make seed   # admin@hynexcloud.test / dev-password-123
make run                                       # then open http://localhost:8080
```

If Postgres is remote or uses a different local role, set `DATABASE_URL` to your connection URL when running `make seed` or `make run`.

> [!WARNING]
> Hynexcloud Bot Panel is in **preview**. The upstream [milestones](docs/spec-v0.md#11-build-order) include end-to-end and isolation tests; this fork has not run in production yet. Next up: a CLI, AI agent templates and the first release.

## Contributing

Run a bot host, or want to? [Open an issue](https://github.com/stripathi02123-tech/Hynex-Bot-panel/issues) with what your panel does badly today. Want to write code? The [spec](docs/spec-v0.md) and the [decision log](docs/decisions.md) explain what is being built and why.

## Star History

<a href="https://www.star-history.com/#stripathi02123-tech/Hynex-Bot-panel&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=stripathi02123-tech/Hynex-Bot-panel&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=stripathi02123-tech/Hynex-Bot-panel&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=stripathi02123-tech/Hynex-Bot-panel&type=Date" />
 </picture>
</a>

## License

[MIT](LICENSE). Host it, change it, sell hosting with it.
