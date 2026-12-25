# Installing Hynexcloud Bot Panel

A Hynexcloud Bot Panel install has two parts:

- **The panel** (`hynexcloud`): one binary with the API and the web UI, backed by Postgres.
- **Nodes** (`hynexcloud-agent`): one agent per server that runs bots. The agent runs as root next to Docker and dials out to the panel, so nodes need no inbound ports.

The panel and a node can share a server, and small installs often start that way.

## The panel

### Requirements

- A Linux server (amd64 or arm64) with systemd.
- Postgres 15 or newer, on the same server or reachable from it.
- A domain such as `panel.example.com`, with TLS from a reverse proxy in front of the panel.

### 1. Download the binary

Pick a version from the [releases page](https://github.com/stripathi02123-tech/Hynex-Bot-panel/releases). The example version below is a placeholder; use a published tag.

```bash
VERSION=0.1.0                      # without the leading "v"
ARCH=amd64                         # or arm64
cd /tmp
curl -fsSLO https://github.com/stripathi02123-tech/Hynex-Bot-panel/releases/download/v$VERSION/hynexcloud_${VERSION}_linux_$ARCH.tar.gz
curl -fsSLO https://github.com/stripathi02123-tech/Hynex-Bot-panel/releases/download/v$VERSION/checksums.txt
sha256sum --check --ignore-missing checksums.txt
tar -xzf hynexcloud_${VERSION}_linux_$ARCH.tar.gz hynexcloud
sudo install -m 0755 hynexcloud /usr/local/bin/hynexcloud
```

### 2. Create a system user and the database

The panel connects over the local Postgres socket as the `hynexcloud` role, so there is no database password to manage.

```bash
sudo useradd --system --home-dir /var/lib/hynexcloud-panel --shell /usr/sbin/nologin hynexcloud
sudo -u postgres createuser hynexcloud
sudo -u postgres createdb --owner hynexcloud hynexcloud
```

If Postgres runs on another host, create a role with a password instead and use a URL like `postgres://hynexcloud:PASSWORD@db.internal:5432/hynexcloud?sslmode=require`.

### 3. Write the config

Generate the secret key that encrypts bot secrets at rest:

```bash
hynexcloud keygen
```

Create `/etc/hynexcloud/panel.env`:

```bash
HYNEXCLOUD_DATABASE_URL=postgres:///hynexcloud?host=/var/run/postgresql
HYNEXCLOUD_PUBLIC_URL=https://panel.example.com
HYNEXCLOUD_SECRET_KEY=paste-the-keygen-output-here
HYNEXCLOUD_DATA_DIR=/var/lib/hynexcloud-panel
HYNEXCLOUD_LISTEN=127.0.0.1:8080
HYNEXCLOUD_TRUST_PROXY=true
```

Use `HYNEXCLOUD_DATA_DIR=/var/lib/hynexcloud-panel` rather than `/var/lib/hynexcloud`, because the agent uses the latter by default if a node runs on the same server. Embedded browser sessions are enabled automatically for localhost development; set `HYNEXCLOUD_EMBEDDED_SESSIONS=true` only if you intentionally embed a trusted preview on another host and its browser blocks cookies. Lock the file down:

```bash
sudo install -d -m 0750 -o root -g hynexcloud /etc/hynexcloud
sudo chown root:hynexcloud /etc/hynexcloud/panel.env
sudo chmod 0640 /etc/hynexcloud/panel.env
```

### 4. Run it with systemd

Create `/etc/systemd/system/hynexcloud.service`:

```ini
[Unit]
Description=Hynexcloud Bot Panel
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
User=hynexcloud
Group=hynexcloud
EnvironmentFile=/etc/hynexcloud/panel.env
ExecStart=/usr/local/bin/hynexcloud serve
StateDirectory=hynexcloud-panel
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now hynexcloud
journalctl -u hynexcloud -f            # should end with "panel listening"
```

The panel runs its database migrations each time it starts.

### 5. Put a reverse proxy in front

With [Caddy](https://caddyserver.com), which fetches the TLS certificate itself, `/etc/caddy/Caddyfile` is:

```caddy
panel.example.com {
	reverse_proxy 127.0.0.1:8080 {
		# Flush at once so live logs (SSE) and the agent WebSocket stream without delay.
		flush_interval -1
	}
}
```

Any other proxy works if it does two things:

- **Passes WebSocket upgrades on `/agent/v1/connect`.** Nodes connect there.
- **Does not buffer server-sent events on `/api/v1/bots/*/stream`.** Live logs and stats use them. Caddy handles both by default. With nginx, add:

```nginx
location ~ ^/api/v1/bots/[^/]+/stream$ {
    proxy_pass http://127.0.0.1:8080;
    proxy_buffering off;
    proxy_read_timeout 1h;
}
location = /agent/v1/connect {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 1h;
}
```

In nginx, also set `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` and `proxy_set_header Host $host;` on every location, and raise `client_max_body_size` to your largest bot upload.

### 6. Create the first admin

```bash
sudo -u hynexcloud sh -c 'set -a; . /etc/hynexcloud/panel.env; exec hynexcloud init --email you@example.com --name "Your Name"'
```

It prompts for the password. In a script, pipe the password in and add `--password-stdin`. Then open `https://panel.example.com` and sign in.

## Nodes

### Requirements

- Linux (amd64 or arm64) with systemd, and root access.
- [Docker Engine](https://docs.docker.com/engine/install/), installed and running.
- `losetup`, `mkfs.ext4`, `resize2fs` and `iptables`. On Debian or Ubuntu: `apt-get install -y util-linux e2fsprogs iptables`.
- Outbound HTTPS to the panel's URL.

### Add a node

1. In the panel, open **Nodes**, then **Add node**. Copy the node token; the panel shows it only once.
2. On the node, run:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/stripathi02123-tech/Hynex-Bot-panel/main/scripts/install-agent.sh \
     | sudo HYNEXCLOUD_PANEL_URL=https://panel.example.com HYNEXCLOUD_NODE_TOKEN=paste-the-token sh
   ```

   The script checks the host, downloads the latest release and verifies its checksum, installs `/usr/local/bin/hynexcloud-agent`, writes `/etc/hynexcloud/agent.env` (mode 0600) and starts the `hynexcloud-agent` systemd unit. It does not install Docker for you. To pin a version, add `HYNEXCLOUD_VERSION=v0.1.0`. The optional settings `HYNEXCLOUD_DATA_DIR`, `HYNEXCLOUD_DNS` and `HYNEXCLOUD_LOG_LEVEL` are passed the same way.
3. Within a few seconds the node shows as **online** on the Nodes page. If it doesn't, check `journalctl -u hynexcloud-agent -f` on the node.

## Upgrading

**Panel.** Back up the database first (see below), repeat step 1 with the new version, then run `sudo systemctl restart hynexcloud`. Migrations run on start.

**Nodes.** Re-run the install command without any variables. It installs the latest release, keeps `/etc/hynexcloud/agent.env` and restarts the agent:

```bash
curl -fsSL https://raw.githubusercontent.com/stripathi02123-tech/Hynex-Bot-panel/main/scripts/install-agent.sh | sudo sh
```

Bots keep running while the agent restarts, and the new agent takes them over. Upgrade the panel before the nodes.

### Migrating from Mechon

Existing `MECHON_*` environment variables are still read when their `HYNEXCLOUD_*` equivalents are absent; the installer also reads an existing `/etc/mechon/agent.env`. The agent detects an existing `/var/lib/mechon` data directory when `/var/lib/hynexcloud` does not exist; keep that directory and its permissions when upgrading. The Docker network, labels and private volume bookkeeping retain their legacy names so running bots can still be adopted. Existing API keys and node tokens remain valid; newly issued tokens use `hx_` and `hn_`. The panel accepts the old browser session cookie and clears both cookie names on logout. Existing custom brand settings are preserved; the upstream default is replaced with Hynexcloud Bot Panel.

## Backups

| What | Where | How |
|---|---|---|
| Database | Postgres | `sudo -u hynexcloud pg_dump -Fc hynexcloud > hynexcloud-$(date +%F).dump` |
| Uploaded bot code | `$HYNEXCLOUD_DATA_DIR/artifacts` on the panel | Copy or `tar` the directory |
| Config and secret key | `/etc/hynexcloud/panel.env` | Store a copy somewhere safe and separate |
| Bot data | `/var/lib/hynexcloud/volumes/*.img` on each node | Copy the disk images, ideally with the bot stopped; for migrated nodes, use `/var/lib/mechon/volumes/*.img` if that is still in use |

To restore, load the dump with `pg_restore --clean --dbname hynexcloud`, put the artifacts back in place and start the panel with the **same** `HYNEXCLOUD_SECRET_KEY`.

## Security notes

- **Keep `HYNEXCLOUD_SECRET_KEY` safe and backed up.** It encrypts bot secrets such as Discord tokens. If you lose it, those secrets can't be read and every customer has to enter them again. If it leaks, an attacker with a database copy can read them.
- `/etc/hynexcloud/panel.env` and `/etc/hynexcloud/agent.env` hold credentials. Keep them readable only by root (and the `hynexcloud` group for the panel).
- A node token lets its holder act as that node. Treat it like a password. If one leaks, issue a new token for that node in the panel and re-run the install command with it (`HYNEXCLOUD_NODE_TOKEN=... sh`).
- Bind the panel to `127.0.0.1` and reach it only through the TLS proxy. Set `HYNEXCLOUD_TRUST_PROXY=true` only when a proxy is in front, because otherwise clients can spoof their IP.
- Nodes need no open inbound ports for Hynexcloud Bot Panel. Firewall them as you would any server.
