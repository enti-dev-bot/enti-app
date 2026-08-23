# ENTI App development

This repository is the ENTI-owned fork of Hermes Agent. The desktop product is
branded and isolated as ENTI while the inherited agent core keeps its Hermes
module and command names for upstream compatibility.

## Repository ownership

- `origin`: `https://github.com/enti-dev-bot/enti-app.git` — ENTI releases and updates
- `upstream`: `https://github.com/NousResearch/hermes-agent.git` — source updates from Hermes

## Local data

The packaged ENTI desktop app uses its own locations by default:

- Agent data: `~/.enti`
- Managed runtime and checkout: `~/.enti/enti-agent`
- Electron data on macOS: `~/Library/Application Support/ENTI`
- Deep links: `enti://` (`enti-dev://` in development)

This keeps ENTI sessions, credentials, settings, and updates separate from an
installed Hermes app. ENTI does not automatically borrow a `hermes` command or
Python module discovered elsewhere on the machine; a normal first launch uses
the ENTI-managed runtime or bootstraps it from the ENTI repository.

The macOS bundle is `ENTI.app` and its executable is `ENTI`, so it can be
installed beside the upstream `Hermes.app` without a filesystem or
LaunchServices collision. Inherited Python module and command names remain
`hermes` to preserve agent-runtime compatibility. Users see the ENTI
application name, three-line brand mark, app identifier, shortcuts, installer
name, data directories, deep-link scheme, and macOS helper names. The first-run
screen currently offers only the local ENTI installation; the existing-gateway
implementation remains available behind `showExistingGatewaySetup` for future
use.

## Development loop

Install the workspace dependencies and an isolated Python runtime once from the
repository root:

```bash
npm install
uv venv ~/.enti/venvs/enti-dev --python 3.11
VIRTUAL_ENV="$HOME/.enti/venvs/enti-dev" uv pip install -e '.[all,dev]'
```

Run the desktop app:

```bash
cd apps/desktop
HERMES_DESKTOP_PYTHON="$HOME/.enti/venvs/enti-dev/bin/python" npm run dev
```

The development build uses this checkout as its backend source. To force an
explicit isolated test location, set the existing Hermes development bridge:

```bash
HERMES_HOME=/tmp/enti-app-test npm run dev
```

## Bring in upstream work

```bash
git fetch upstream
git checkout main
git merge --ff-only upstream/main
git push origin main
```

If ENTI changes prevent a fast-forward, integrate upstream on a dedicated
branch, resolve the differences, test, and merge that branch into ENTI main.

## Build a local macOS app

```bash
cd apps/desktop
npm run pack
```

The unpacked application is written under `apps/desktop/release/`. Installer
artifacts can be created with `npm run dist:mac:dmg`.

## Update ownership

ENTI's passive update check and installer bootstrap use the ENTI GitHub fork.
The active updater follows the runtime checkout's `origin`, which the ENTI
installer also creates from the ENTI fork. Nous remains available only as the
explicit `upstream` source for deliberate integrations.
