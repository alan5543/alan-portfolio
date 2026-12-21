# The objects on the table

Every object on the site is modelled in Python with Blender (`bpy`), in centimetres, and rendered from straight
above with the same sun. Each one is rendered twice: the object, and its shadow alone. The site stacks the two,
so it can lift an object by moving the layers apart.

## Set up

```bash
python3.13 -m venv .venv && .venv/bin/pip install bpy==5.3.1
npm install
```

`GPU=1` renders on an Apple GPU (Metal). Leave it out to use the processor.

## Change something and render it again

1. **Words printed on an object** (parcel label, book cover, robot sticker): edit `textures/*.html`, then cut the picture out again.

   ```bash
   node tools/shoot.mjs textures/tex.html textures 1 cover label name name2 screen same
   node tools/shoot.mjs textures/small.html textures 1 pass rec slate ptag pena penb penc
   ```

   `wallet-r.png` is a capture of the Stamplx demo wallet.

2. **Render.** The numbers are the ones used for the site.

   ```bash
   GPU=1 .venv/bin/python blender/hero.py   out/hero   book,phone,device,robot,parcel,glasses,coffee,stamp 72 64
   GPU=1 .venv/bin/python blender/scenes.py out/scenes openbook,phoneblank,deviceup,devicedown,robothuman,robotphi,parcelor 1 64
   GPU=1 .venv/bin/python blender/small.py  out/small  clapper,boarding,receipt,pencils,fork 1 64
   GPU=1 .venv/bin/python blender/bellside.py out/small
   ```

3. **Pack** the renders into `site/public/v5/table` and `site/src/v5/table.json` (size and offset of every layer).

   ```bash
   node tools/pack.mjs out/hero   66 book:30 phone:22 device:20 robot:27 parcel:30 glasses:21 coffee:24 stamp:18
   node tools/pack.mjs out/scenes 66 openbook:35 robothuman:27 robotphi:27 parcelor:30
   node tools/pack.mjs out/scenes 90 phoneblank:20 deviceup:20 devicedown:20
   node tools/pack.mjs out/small  40 clapper:24 boarding:24 receipt:24 pencils:24 fork:24
   node tools/bell.mjs out/small
   ```

## The rest

| What | How |
|---|---|
| The live glasses | `.venv/bin/python blender/glb.py out/glasses.glb`, then `npx @gltf-transform/cli meshopt out/glasses.glb ../site/public/v5/glasses.glb --level high` |
| Their stand-in picture | `node tools/glasses-poster.mjs` (needs `npm run dev` in `site/`) |
| Ink stamps | edit `textures/stamps.html`, then `node tools/stamps.mjs` |
| Link preview and touch icon | `node tools/brand.mjs` (needs `npm run dev` in `site/`) |
