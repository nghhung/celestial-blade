# Xianxia Sword Moon

A xianxia (Chinese fantasy cultivation) night theme for the Claude Desktop app. It paints an animated
backdrop behind the chat, draws flying-sword formations over it, and replaces the waiting words with
cultivation phrases. It is a Claude Code mod: a hooks module that calls `$.theme.set`, with no binary
patching. The terminal and editors draw no theme, so it only shows in the desktop and mobile apps.

## Install

In a Claude Code terminal session:

```text
/plugin install xianxia-sword-moon --marketplace nghhung/xianxia-sword-moon
```

Answer `y` to add the marketplace, then pick a scope. The theme applies when a session starts and
again on every message.

## Scenes

Switch with `/scene <name>`, or type `/scene` alone to rotate.

| Scene | What you see |
| --- | --- |
| `night-sea` (default) | A moon over a night sea with rolling waves and moonlit ripples, a golden dragon, a fire phoenix, a spirit ship and a cultivator on a sword |
| `immortal-sect` | A grand sect of floating peaks with halls, rope bridges, a spring and qi pillars above a sea of cloud |
| `battlefield` | A blood moon over a ridge of planted swords, with two massed fleets and V-formations of sword riders |

## Sword formations

Switch with `/formation <name>`, or type `/formation` alone to rotate. A formation flies in every scene.

| Formation | Movement |
| --- | --- |
| `three-talents` (default) | Three jade swords chase each other round a tilted ellipse |
| `purple-thunder` | Six violet swords turn in a ring, with lightning between their tips |
| `vermilion-lotus` | Eight fire swords open like lotus petals, then take turns to sweep out |
| `ten-thousand-swords` | Twenty-four swords spiral into the array, whirl, then scatter |

## Other commands

- `/xianxia-off` turns the look off. `/xianxia-off on` brings it back.
- Your choice of scene and formation lasts until the mod reloads; a new session starts on the defaults.

## Waiting words

While Claude thinks, the spinner shows one of: Circulating the Heavenly Cycle, Comprehending the True
Scripture, Condensing Sword Qi, Awakening the Spirit Sense, Refining the Elixir, Unfolding the Sword Array.

## Notes

- Everything is vector art drawn from code. The backdrop is rebuilt from `hooks/` at load; there are no image files.
- Scenes are heavy in places (the largest is about 90,000 characters of SVG). If animation stutters on your machine, try `/scene night-sea` and a lighter formation such as `three-talents`.
- Colors come from `hooks/make-colors.js`, a helper copied from Claude Code's theme-authoring skill.

## License

MIT. See `LICENSE`.
