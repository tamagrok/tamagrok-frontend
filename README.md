# TamaGROK

**A next-generation virtual pet experience powered by AI.**

TamaGROK reimagines the classic virtual pet concept with modern web technologies and optional autonomous AI care. Your pet lives, grows, and evolves in a rich pixelated world with dozens of activities, locations, and interactions.

---

## The Game

TamaGROK is a complete virtual pet simulation featuring:

### Life Cycle & Evolution
Your pet progresses through distinct life stages — from a fragile baby requiring constant attention to a fully independent adult. Evolution paths branch based on care quality, creating unique outcomes for every player.

### Living World
- **Home** — Your pet's personal room with customizable furniture and decorations
- **Park** — Outdoor area for exercise and encounters with wildlife
- **Arcade** — Multiple minigames to boost happiness and earn rewards
- **Restaurant** — Purchase and consume various foods
- **Mall** — Shop for accessories, items, and furniture
- **Market** — Buy groceries and crafting ingredients
- **Clinic** — Medical care when your pet gets sick
- **School** — Educational minigames that improve stats

### Core Mechanics
- **Hunger, Sleep, Fun, Health** — Four primary stats to manage
- **Cleanliness & Bladder** — Secondary needs requiring attention
- **Friendship & Discipline** — Shape your pet's personality
- **Moodlets** — Dynamic status effects reflecting your pet's emotional state

### Dynamic Systems
- **Weather** — Rain, sun, snow affecting outdoor activities
- **Seasons** — Visual and gameplay changes throughout the year
- **Day/Night Cycle** — Internal game clock with sleep schedules
- **Random Encounters** — Wildlife visitors, mail, and special events

---

## AI Agent Integration

TamaGROK features an optional **autonomous AI caretaker** that can manage your pet 24/7. The AI agent:

- Monitors all vital stats in real-time
- Makes intelligent care decisions
- Executes actions with full visual feedback
- Handles emergencies automatically
- Learns your pet's patterns and preferences

The agent communicates via WebSocket, receiving game state and sending commands that execute with proper animations — the pet is actually being cared for, not just having numbers changed.

---

## Architecture

### `/src` — Application Core

| Directory | Purpose |
|-----------|---------|
| `activities/` | All interactive activities: feeding, bathing, playing, working, minigames |
| `agent/` | WebSocket bridge for AI agent communication |
| `core/` | Game engine: initialization, game loop, scene management, event system |
| `data/` | Game definitions: 100+ foods, 50+ items, accessories, achievements, buffs |
| `entities/` | Core classes: Pet, PetDefinition, Animal, Plant with full state management |
| `scenes/` | Location definitions with backgrounds, interactions, and spawn points |
| `services/` | Persistence (IndexedDB), analytics, external API integration |
| `systems/` | Weather engine, garden simulation, furniture placement, animal behavior |
| `ui/` | Complete UI framework: handlers, components, sprites, controls |
| `utils/` | Math, string, array, image, file, cookie utilities |

### `/resources` — Game Assets
- 400+ sprites for characters, items, and UI
- Multiple backgrounds for each location and weather condition
- Sound effects for all interactions
- Seasonal variants of visual assets

---

## Technical Highlights

- **Zero Dependencies** — Pure vanilla JavaScript, no frameworks
- **ES6 Modules** — Clean, maintainable codebase with proper imports
- **HTML5 Canvas** — Custom 2D rendering engine with sprite animation
- **IndexedDB** — Robust client-side persistence with fallback
- **WebSocket** — Real-time bidirectional communication for AI agent
- **PWA Ready** — Installable as a standalone application

---

## By The Numbers

| Metric | Count |
|--------|-------|
| JavaScript Modules | 80+ |
| Lines of Code | 25,000+ |
| Food Items | 100+ |
| Playable Minigames | 8 |
| Locations | 10+ |
| Pet Evolutions | 50+ |
| Accessories | 30+ |
| Achievements | 40+ |

---

## Visual Style

TamaGROK features a carefully crafted pixel art aesthetic that pays homage to classic virtual pets while offering modern visual polish:

- Expressive character animations
- Dynamic weather effects
- Seasonal color palettes
- Responsive UI scaling
- Smooth transitions between scenes

---

## Related Projects

- **TamaGROK Agent** — Autonomous AI caretaker backend (separate repository)
