# MOHAMED REDA // PORTFOLIO.EXE

> *"A CV that refused to be boring."*

An interactive portfolio disguised as a small retro RPG, inspired by *Undertale* and *Deltarune*.
Instead of scrolling through a CV, you walk through a **Hall of Projects**, meet each project as a
**boss**, and read it (or fight it) in turn-based, bullet-hell battles. The journey ends in a
**Trophy Room** where every project is on display with its report, repository and live website.

Built with plain **HTML, CSS and vanilla JavaScript** (Canvas 2D + Web Audio API).
No framework, no build step, no dependencies.

---

## ▶ Play

- **Online:** [kami-p.github.io/reda-portfolio-rpg](https://kami-p.github.io/reda-portfolio-rpg/)
- **Locally:** open `index.html` in any modern browser. That's it.

> Tip: **Recruiter Mode** on the title screen skips the game and goes straight to the Trophy Room.

### Controls

| Action  | Keyboard                    | Mouse / touch                |
|---------|-----------------------------|------------------------------|
| Move    | Arrow keys / WASD           | Click the floor to walk / D-pad |
| Confirm | Z / Enter / Space           | Click / A button             |
| Back    | X / Shift                   | B button                     |

---

## 🎮 Content

### ACT 1 — EST OUJDA *(DUT Web Design & Digital Marketing, 2024–2026)*

| # | Boss | Project | Links |
|---|------|---------|-------|
| 1 | **HIDEOUS PIZZA** | PFE: web app for managing a pizzeria (team project) | [Report](assets/reports/RAPPORT_DE_PROJET_DE_FIN_DETUDE.pdf) · [Repo](https://github.com/kami-p/Pizzeria) · [Website](https://pfe.page.gd/) |
| 2 | **ITISALAT** | Internship: web app for selling telecom products & services (Espacenet, Orange partner agency) | [Report](assets/reports/RAPPORT_DE_STAGE.pdf) · [Repo](https://github.com/kami-p/Orange) |
| 3 | **SYS // THIS PORTFOLIO** | This game | [Report](assets/reports/RAPPORT_PORTFOLIO_RPG.pdf) · you're looking at it |

### ACT 2 — ESIAI OUJDA *(coming soon)*

The chapter structure is ready: a sealed ACT 2 door waits in the Trophy Room, and the title screen
already lists the chapter.

### Features

- Three SOUL modes in battle: **red** (free move), **blue** (gravity & jumps), **green** (shield).
- 4 attack patterns per boss + a desperation pattern, telegraphed warnings, a resizing bullet box.
- **ACT / MERCY** system: read a project (view its report, repo, website) to spare it.
- TP from grazing bullets unlocks a special ACT. A real Game Over with retry, and the game gets slightly easier each time you die.
- Pacifist / Neutral / No Mercy routes, shown on the route plaque.
- Chiptune music sequencer and synthesized SFX (Web Audio, no audio files).
- Progress saved in `localStorage`; responsive layout with on-screen controls on mobile.

---

## 🗂 Project structure

```
.
├── index.html                  # Markup for every scene + script/style includes
├── css/
│   ├── base.css                # Design tokens, top bar, stage
│   ├── title.css               # Title screen + chapter card
│   ├── overworld.css           # Hall / Trophy Room scene, dialogue box
│   ├── battle.css              # Battle scene, menus, HP/TP bars
│   ├── overlays.css            # Fakeout, transitions, game over
│   ├── mobile.css              # On-screen D-pad / buttons
│   └── modal.css
├── js/                         # Loaded in this order (numbered on purpose)
│   ├── 00-helpers.js           # $, rand, clamp, ...
│   ├── 01-audio.js             # SFX + chiptune sequencer
│   ├── 02-save.js              # ACTS (chapters) + localStorage save
│   ├── 03-bosses.js            # Boss data, dialogue, PROJECT_LINKS  ← edit links here
│   ├── 04-scenes.js            # Scene switching, title screen, chapter card, HUD
│   ├── 05-typewriter.js        # Typewriter text effect
│   ├── 06-overworld.js         # Dialogue system, NPCs, hall interactions
│   ├── 07-trophy-room.js       # Trophy Room, exhibits, About Me, CV & contact, ACT 2 door
│   ├── 08-overworld-render.js  # Overworld update + drawing (hall, doors, NPCs, player)
│   ├── 09-transitions.js       # Battle transitions + boss 3 fakeout
│   ├── 10-battle-ui.js         # Battle state machine, FIGHT/ACT/ITEM/MERCY
│   ├── 11-bullet-hell.js       # Bullet box, SOUL modes, attack patterns
│   ├── 12-render.js            # Arena, boss stage, boss sprites
│   ├── 13-starfield.js         # Background starfield
│   ├── 14-input.js             # Keyboard, mouse, touch
│   └── 15-main.js              # Fixed-timestep main loop + boot
└── assets/
    ├── cv/                     # CV (PDF) opened from the Trophy Room
    └── reports/                # PDF reports opened from the game
```

The scripts are classic `<script>` files that share one global scope, so **the order in
`index.html` matters**: data and helpers first, `15-main.js` (which boots the game) last.
No bundler or local server is needed, and the game also runs straight from `file://`.

---

## ✏️ Editing

**Project links**: `js/03-bosses.js` → `PROJECT_LINKS`. An empty `website` hides the
"Check Website" option; an empty `report`/`repo` shows a "not available yet" message.

```js
espacenet: { report: 'assets/reports/RAPPORT_DE_STAGE.pdf', repo: 'https://github.com/kami-p/Orange', website: '' },
```

**CV & contact**: `js/03-bosses.js` → `CONTACT` (email, phone, LinkedIn, GitHub, CV path). An empty
value hides its button. To update the CV, replace `assets/cv/CV_Laaouj_Mohamed_Reda.pdf`.

**About Me & exhibits**: `js/07-trophy-room.js` → `EXHIBITS` and the `about` node in `TROPHY_NODES`.

**Reset your save**: clear the `reda_portfolio_rpg_v2` key in the browser's localStorage.

---

## 👤 Author

**Mohamed Reda LAAOUJ**: Computer Science & AI engineering student at ESIAI Oujda (2026 – present);
DUT Web Design & Digital Marketing, EST Oujda (Université Mohammed Premier), 2024–2026.

📄 [CV](assets/cv/CV_Laaouj_Mohamed_Reda.pdf) · ✉️ reda0684002300@gmail.com · [LinkedIn](https://www.linkedin.com/in/reda0108) · [GitHub](https://github.com/kami-p)

## Credits

Fan-inspired by *Undertale* and *Deltarune* by Toby Fox. This is an original, non-commercial
portfolio project; all code, art (drawn procedurally on canvas) and music are original and it is
not affiliated with or endorsed by the original games. Fonts: *Press Start 2P* and *VT323* (Google Fonts).
