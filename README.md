# Celestial Blade

A xianxia night theme for Claude Code. It paints an animated backdrop behind the chat in the desktop and mobile apps, flies sword formations over it, follows your cursor with a flying sword, and gives the terminal a matching moon-and-sword look.

It is a Claude Code mod: a hooks module that calls `$.theme.set`. No binary patching.

![Celestial Blade demo: the night sea scene with the three talents sword formation](docs/images/demo-night-sea.gif)

## Install

In a Claude Code terminal session:

```text
/plugin install celestial-blade --marketplace nghhung/celestial-blade
```

Answer `y` to add the marketplace, then pick a scope. The theme is applied when a session starts and again on every message.

To try a local checkout instead:

```bash
claude --plugin-dir ~/celestial-blade
```

## Scenes

Switch with `/scene <name>`, or type `/scene` alone to rotate.

| Scene | What you see |
| --- | --- |
| `night-sea` (default) | A moon over a night sea with waves and moonlight ripples, a golden dragon, a fire phoenix, a spirit ship and a cultivator on a sword |
| `immortal-sect` | A sect on floating peaks with pagodas, rope bridges, cranes and qi pillars, under a huge moon above a sea of cloud |
| `battlefield` | A blood moon over a ridge of planted swords, two massed fleets, V-formations of sword riders and elders of every cultivation rank behind them. Each lightning strike lights the ground below |

![Night sea](docs/images/scene-night-sea.jpg)
![Immortal sect](docs/images/scene-immortal-sect.jpg)
![Battlefield](docs/images/scene-battlefield.jpg)

### Start the battle

Type `/battle` and the `battlefield` scene plays a real fight, once, with a winner. Every rider, elder and war ship is a unit with hit points:

| Rank | Hit points | Spell |
| --- | --- | --- |
| Foundation Establishment (riders on flying swords) | 2 | a small bolt, 1 damage |
| Golden Core | 4 | a gold bolt, 2 damage |
| Nascent Soul | 8 | a violet bolt, 4 damage |
| Spirit Transforming | 16 | a beam, 8 damage |
| Great Ascension | 32 | a beam, 16 damage |
| War ship | 32 | two bolts per volley, 8 damage each, and a wide-area shell that deals 5 to every enemy near where it lands |

Each spell leaves a living cultivator, flies to a living enemy and hits it. A unit dims as it loses hit points and vanishes at 0. The higher ranks join later, so the fight escalates. A host falls when its last cultivator falls: its fleet then sinks, the other host glows gold, and the field settles back into the standoff and every fallen unit returns.

Every `/battle` is a different fight and either host can win. `/battle jade` or `/battle crimson` makes that host win. `/battle` again (or `/battle off`) calls it off. `/battle` from another scene switches to the battlefield first. The cursor sword rests while a battle plays and returns when it ends.

## Swords

Switch with `/sword <name>`, or type `/sword` alone to rotate. The sword's formation flies in every scene.

| Sword | Movement |
| --- | --- |
| `jade` (default) | Three jade swords chase each other round a tilted ellipse |
| `thunder` | Six violet swords turn in a ring, with lightning between their tips |
| `fire` | Eight fire swords open like lotus petals, then take turns to sweep out |
| `gold` | Twenty-four swords spiral into the array, whirl, then scatter |

| | |
| --- | --- |
| ![Three talents](docs/images/formation-three-talents.jpg) | ![Purple thunder](docs/images/formation-purple-thunder.jpg) |
| ![Vermilion lotus](docs/images/formation-vermilion-lotus.jpg) | ![Ten thousand swords](docs/images/formation-ten-thousand-swords.jpg) |

## Cursor sword and click formations

On the desktop app a sword follows the pointer. Its tip turns the way it moves, and it takes the design of the chosen formation: jade, violet, fire or gold.

By default no formation shows. Click anywhere, even over the chat, and swords split off the cursor sword and fly into the formation around that point, with a neon ring and hexagon. The formation holds for a few seconds, then fades.

Hold the mouse button down for 5 seconds and the cursor sword launches a swarm of eight swords that circle the held point and follow the pointer as you drag. It also casts sword shadows: every 0.4 seconds a fan of three translucent copies of the sword flies out along the way its tip points. Steer the mouse to turn the next volley. Let go and the swarm flies home and fades.

This runs as a GPU shader, so it is desktop only. Mobile and Reduce Motion keep the plain scene. Weak GPUs show the scene without the shader.

## Terminal look

Pick the **Celestial Blade** theme with `/theme` in the terminal. Everything below only shows while that theme is picked, so other themes are left alone.

- A night-blue palette with moon gold, jade and violet, defined for every theme role.
- A banner above the prompt until your first message: a gradient sky, a pulsing golden moon and petals drifting past, repainted about 15 times a second without redrawing the screen.
- A violet card round your prompts, labelled "Fellow Daoist".
- A moon-and-sword rule above each reply.
- Fenced code drawn as a snippet card: a rounded frame, the language and line count, a line-number gutter and a `⧉ Copy` button (clicks need fullscreen mode).
- Cultivation-style closing words such as "Condensed Sword Qi", a moon-phase spinner and a `⚔ Celestial Blade` badge in the footer.

## Other commands

- `/blade-off` turns the look off. `/blade-off on` brings it back.
- Your scene and formation stay until the mod reloads. A new session starts on the defaults.

## Waiting words

While Claude thinks, the spinner shows one of: Circulating the Heavenly Cycle, Comprehending the True Scripture, Condensing Sword Qi, Awakening the Spirit Sense, Refining the Elixir, Unfolding the Sword Array.

## Vivid effects

Every scene adds three aurora ribbons, slow-breathing violet, teal and rose washes, twinkling coloured stars, meteors and rising spirit-qi motes. Your chat bubble glows violet and Claude's glows jade.

## Notes

- Everything is vector art drawn from code. The backdrops are built from `hooks/` on load, with no image files.
- Some scenes are heavy (the largest is about 130,000 SVG characters). If animation stutters, try `/scene night-sea` and a lighter sword such as `/sword jade`.
- Colours come from `hooks/make-colors.js`, a helper copied from Claude Code's theme-authoring skill.
- The terminal draws no backdrop or SVG, so the scenes appear in the desktop and mobile apps only. The terminal gets the colour theme and the banner, cards and snippets described above.

## License

MIT. See `LICENSE`.
