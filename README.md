# Anonymous Client

A userscript client for [Starblast.io](https://starblast.io), made for a selected group of players.

## Features

- **Ship presets** and a **players** tab in the ANONYMOUS panel
- **Name styles:** colour, gradient, glow, outline and fonts, visible to other client users
- **Squad chat** with verification and alerts
- **Weapon Store:** auto-buy by priority, burst buy, sell gems, delete all secondaries
- **Survival timer**, custom **gem colours** and a reworked game theme
- **Settings backup:** export and import as JSON

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Create a new script and paste the contents of `dist/anon-client.user.js`.
3. Save and reload Starblast.

## Controls

| Key | Action |
|---|---|
| `Enter` | Open chat / send message |
| `Esc` | Close chat input |
| `Shift` + `Enter` | Hide / show chat |
| `F1` | Move and resize the chat box |
| `E` | Toggle auto-buy |
| `V` (hold) | Sell gems |
| `D` | Burst buy |
| `Shift` (on release) | Delete all secondaries, turn auto-buy off and buy ship upgrades |

The Weapon Store keys can be changed in the settings.

## Chat commands

| Command | Action |
|---|---|
| `/verify CODE` | Verify with your access code |
| `/settings` | Open the settings window |
| `/alert MESSAGE` | Send a squad alert |
| `/help` | Show all commands |

## Development

The source is split into one file per feature in `src/`. Build the userscript with Node.js:

```bash
node build.js
```

The result is written to `dist/anon-client.user.js`. Edit the files in `src/`, not the built file.

## Credits

- Made by **Xixioso** and **Hiraeth**
