---
name: generate-mascot
description: Interview the person, then design a soft collectible 3D mascot (any subject — animal, gadget, vehicle, building, food, toy, or a custom silhouette) as a validated JSON spec, and deliver the vector preview, five animated SVG states, the image prompt and a finished render. Not for logos, flat icons or photo-real characters.
---

# Generate mascot

From a conversation to a finished mascot. Everything you need to design the spec is in [references/system-prompt.md](references/system-prompt.md); the catalog of subjects and gadgets is in [docs/catalog.md](../../docs/catalog.md). Read both before step 2.

## 1. Interview first — at least three questions, in one round

Never design before asking. Ask these together in one message, using your host's question tool when it has one (multiple choice with an "other"), otherwise as a short numbered list with example answers:

1. **What is it for?** The product or brand, who uses it, and where the mascot will live (app icon, onboarding, stickers, social, packaging).
2. **What should it feel like, and what could it be?** Two or three feelings (calm, playful, premium, brave…) and any subject idea: an animal, an object, a vehicle, a building, a food, a toy, or "surprise me".
3. **What are the visual rules?** Brand colors (hex if they have them), materials they like or hate (plush, crochet, clay, vinyl, wood, tin…), anything to avoid.

Add a fourth or fifth only when it changes the design: a gadget that means something for the product (a lamp for guidance, a key for real estate), the language for the name, or must-have symbols. If the request already answers part of a question, keep the question but narrow it to what is still missing; the three topics always get asked.

## 2. Propose three directions

Write three short directions that differ in subject or family, not only in color (for example a crochet bunny, a tin wind-up robot, a felted owl). For each: one line of concept, the subject, material, signature gadget, and why it fits. Recommend one and say why in one sentence. Let the person pick, mix or ask for changes; if they say "you choose" or "surprise me", go with your recommendation.

## 3. Write the spec and make it

Write the chosen direction as a spec following the system prompt. Use a catalog subject when one fits; draw a `custom` silhouette only when none does. Then, from the repo root:

```sh
node scripts/make.ts /tmp/<id>.json --strict
```

Add `--out <dir>` to write somewhere else. It writes `out/<id>/`: `preview.svg`, `idle.svg`, `happy.svg`, `wave.svg`, `think.svg`, `celebrate.svg` (animated), `prompt.txt` and `index.html` (a sheet with everything). Fix every error or warning it prints and run again; stop after three failed rounds and report the last messages.

## 4. The finished image — use your own generator first

- **If you can generate images yourself** (ChatGPT, Codex, Gemini, any host with an image tool): generate it now from `out/<id>/prompt.txt`, square 1:1, and save it as `out/<id>/render.png`. Then run `make` once more so `index.html` shows it.
- **If you cannot** (for example, you are a text-only assistant): run `node scripts/make.ts /tmp/<id>.json --image`. It uses whatever this machine has (the Codex CLI login, then `GEMINI_API_KEY`) and says plainly if there is none.
- **If neither works:** hand over `prompt.txt` and say which tools can use it.

Look at the render before you deliver it. If it lost the face, the subject or the colors, adjust the spec (usually `brief`, colors or the gadget) and generate again once.

## 5. Deliver

Reply with the spec on one line, the folder path, the render (or why there is none), and one sentence on what to try next (another state, a variation, a sticker set).

## Continue from the selected mascot

When a request already identifies an approved character, reuse its spec, palette and render. For a moodboard, continue with [direct-mascot-brand](../direct-mascot-brand/SKILL.md). For a branding kit or brand book, run [build-mascot-brand-kit](../build-mascot-brand-kit/SKILL.md). For just channel assets or poses, use [produce-mascot-assets](../produce-mascot-assets/SKILL.md). If these deliverables were part of the original request, run the corresponding stage before delivering.
