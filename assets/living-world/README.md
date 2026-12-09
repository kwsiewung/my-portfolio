# Living World asset library

This library holds original 2D woodland illustrations for Identity and Selected Work. A selected set of optimised WebP derivatives is integrated into the portfolio. The catalogue also preserves the original PNG and GIF library.

| Directory | Contents |
| --- | --- |
| `references/` | Immutable mouse references and the art direction |
| `animals/<animal>/` | Per-animal master, action PNG sheets and animation metadata |
| `seasons/<season>/` | Individual transparent natural elements grouped by material or use |
| `backgrounds/` | Four landscapes, continuous panorama and independent parallax layers |
| `textures/`, `effects/`, `props/` | Seasonal materials and independent interaction assets |
| `previews/` | Review files kept separate from production artwork |

Empty directories exist locally and will become versionable as they receive files. Paths in the central manifest are relative to this directory. Animation paths resolve from their animal directory. Frames are indexed left to right, then top to bottom. Anchor coordinates use pixels from the top-left of a frame. Suggested speeds use CSS pixels per second at the suggested display scale.

The current animal batch covers bird, turtle, rabbit, dog and elephant, in that order. Mouse and cat artwork remains in the library. Mouse Alert is approved, and Look Back, the last planned mouse clip, is ready for review. Review each new master before producing its actions. Seasonal objects, layered environments, textures, effects and props follow separately. Use PNG masters with true alpha. Optional WebP derivatives share the base name and get their own verified manifest entry. See [art direction](references/ART_DIRECTION.md) and [production checklist](ASSET_PROGRESS.md).

