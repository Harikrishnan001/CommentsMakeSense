# Remotion tutorial: from zero to rendered video

A practical guide to making videos with [Remotion](https://www.remotion.dev), with links to the official documentation for every topic.

- The examples are plain JavaScript (JSX), like the rest of this repository.
- This repository uses Remotion `^4.0.551`. The official docs track the latest 4.x release, so a few APIs may be newer than your installed version. Pages mark this with "Available from vX.Y.Z".
- Every link below was checked against the official docs while writing this guide.

## Contents

1. [What Remotion is](#1-what-remotion-is)
2. [Set up a project](#2-set-up-a-project)
3. [The core building blocks](#3-the-core-building-blocks)
4. [Animation](#4-animation)
5. [Assets: images, fonts, audio, video](#5-assets-images-fonts-audio-video)
6. [Props and dynamic data](#6-props-and-dynamic-data)
7. [The Studio](#7-the-studio)
8. [Rendering](#8-rendering)
9. [Beyond the basics](#9-beyond-the-basics)
10. [Debugging and common mistakes](#10-debugging-and-common-mistakes)
11. [Tutorial: build a small video step by step](#11-tutorial-build-a-small-video-step-by-step)
12. [How this repository uses Remotion](#12-how-this-repository-uses-remotion)
13. [Learning path and all references](#13-learning-path-and-all-references)

---

## 1. What Remotion is

Remotion lets you make videos with React. A video is a function of time: Remotion gives your component a **frame number**, and your component returns what that frame looks like.

```jsx
import {AbsoluteFill, useCurrentFrame} from 'remotion';

export const MyComposition = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontSize: 100}}>
      The current frame is {frame}.
    </AbsoluteFill>
  );
};
```

To render a video, Remotion opens your component in a headless browser, takes a screenshot of every frame, and encodes the screenshots (and audio) into a video file. Because every frame is rendered independently, **everything that moves must be calculated from the frame number**.

**Video properties.** A composition has four: `width`, `height` (pixels), `fps` (frames per second) and `durationInFrames`. The first frame is `0` and the last is `durationInFrames - 1`.

Read first:
- [The fundamentals](https://www.remotion.dev/docs/the-fundamentals)
- [Basics](https://www.remotion.dev/docs/basics)
- [Terminology](https://www.remotion.dev/docs/terminology/): composition, sequence, bundle, public directory, entry point, Studio, Player and more

---

## 2. Set up a project

### Quickest way

```bash
npx create-video@latest
```

This asks which template to start from and creates a working project. (The Remotion docs use this command for flags such as `--tailwind` and `--render-server`.)

### What a project contains

A Remotion project has three main pieces. The same layout is used in this repository.

```
my-video/
├─ public/            static assets (images, audio, fonts)
├─ src/
│  ├─ index.js        entry point: registers the root
│  ├─ Root.jsx        registers compositions
│  └─ MyComposition.jsx
└─ package.json
```

**Entry point** (`src/index.js`):

```jsx
import {registerRoot} from 'remotion';
import {RemotionRoot} from './Root';

registerRoot(RemotionRoot);
```

**Root file** (`src/Root.jsx`): lists every video you can preview or render.

```jsx
import React from 'react';
import {Composition} from 'remotion';
import {MyComposition} from './MyComposition';

export const RemotionRoot = () => (
  <>
    <Composition
      id="MyComposition"
      component={MyComposition}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
```

**Scripts** (`package.json`):

```json
{
  "scripts": {
    "dev": "remotion studio src/index.js",
    "render": "remotion render src/index.js MyComposition out/video.mp4"
  }
}
```

Install the packages: `remotion`, `@remotion/cli`, `react`, `react-dom` (and `@remotion/google-fonts` if you use Google Fonts).

Read:
- [Compositions](https://www.remotion.dev/docs/compositions)
- [`<Composition>` API](https://www.remotion.dev/docs/composition)
- [Terminology: entry point, root file](https://www.remotion.dev/docs/terminology/)

---

## 3. The core building blocks

| Piece | Purpose | Docs |
|---|---|---|
| `useCurrentFrame()` | The current frame number, relative to the nearest `Sequence` | [docs](https://www.remotion.dev/docs/use-current-frame) |
| `useVideoConfig()` | `width`, `height`, `fps`, `durationInFrames`, `id`, `props` | [docs](https://www.remotion.dev/docs/use-video-config) |
| `<AbsoluteFill>` | A full-size, absolutely positioned `div` for layering content | [docs](https://www.remotion.dev/docs/absolute-fill) |
| `<Sequence>` | Places content on the timeline at a frame, for a duration | [docs](https://www.remotion.dev/docs/sequence) |
| `<Series>` | Plays scenes one after another | [docs](https://www.remotion.dev/docs/series) |
| `<Composition>` | Registers a renderable video | [docs](https://www.remotion.dev/docs/composition) |

### Layering with `<AbsoluteFill>`

Layers rendered later appear on top:

```jsx
<AbsoluteFill>
  <AbsoluteFill style={{backgroundColor: '#1e1e1e'}} />
  <AbsoluteFill><h1>This text is on top</h1></AbsoluteFill>
</AbsoluteFill>
```

### Timing with `<Sequence>`

All children of a `<Sequence>` see a **shifted frame**: when the sequence is at frame `from`, its children are at frame `0`. This lets you write each scene as if it starts at 0.

```jsx
import {Sequence} from 'remotion';

<>
  <Sequence durationInFrames={30}><Intro /></Sequence>          {/* frames 0 to 29 */}
  <Sequence from={30} durationInFrames={30}><Clip /></Sequence> {/* frames 30 to 59 */}
  <Sequence from={60}><Outro /></Sequence>                      {/* frame 60 to the end */}
</>
```

Notes from the docs:
- Sequences are wrapped in an `<AbsoluteFill>` by default, so they overlay each other. Pass `layout="none"` to opt out.
- Nested sequences cascade: a sequence at frame 60 inside one at frame 30 starts its children at frame 90.
- `premountFor` mounts a sequence earlier so assets can load.

### Scenes in order with `<Series>`

```jsx
import {Series} from 'remotion';

<Series>
  <Series.Sequence durationInFrames={40}><SceneOne /></Series.Sequence>
  <Series.Sequence durationInFrames={20}><SceneTwo /></Series.Sequence>
  <Series.Sequence durationInFrames={70}><SceneThree /></Series.Sequence>
</Series>
```

`offset` on a `Series.Sequence` delays it (positive) or overlaps it with the previous scene (negative).

---

## 4. Animation

Animation means changing a property over time. In Remotion you calculate the property from the frame.

### `interpolate()`: map one range to another

```jsx
import {interpolate, useCurrentFrame} from 'remotion';

const frame = useCurrentFrame();

// 0 at frame 0, 1 at frame 20
const opacity = interpolate(frame, [0, 20], [0, 1]);

// Stop at the ends instead of continuing to grow
const scale = interpolate(frame, [0, 20], [0, 1], {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});

// Fade in and out using several keyframes
const {durationInFrames} = useVideoConfig();
const fade = interpolate(frame, [0, 20, durationInFrames - 20, durationInFrames], [0, 1, 1, 0]);
```

Useful options:
- `extrapolateLeft` / `extrapolateRight`: `extend` (default), `clamp`, `wrap`, `identity`
- `easing`: a curve from `Easing`, or an array with one easing per segment
- The output can also be CSS strings such as `'0px 240px'` for `translate` (see the docs for transform values)

### Easing

```jsx
import {Easing, interpolate} from 'remotion';

interpolate(frame, [0, 100], [0, 1], {
  easing: Easing.bezier(0.8, 0.22, 0.96, 0.65),
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});
```

`Easing` provides `ease`, `quad`, `cubic`, `bounce`, `elastic`, `bezier()` and the helpers `in()`, `out()` and `inOut()`.

### `spring()`: physics-based motion

```jsx
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

const frame = useCurrentFrame();
const {fps} = useVideoConfig();

const value = spring({frame, fps});                          // 0 to 1, with a slight bounce
const smooth = spring({frame, fps, config: {damping: 200}}); // no bounce
const delayed = spring({frame, fps, delay: 20});             // starts at frame 20
```

A spring returns `0 to 1` by default, so combine it with `interpolate()` to map it to any range:

```jsx
const marginLeft = interpolate(value, [0, 1], [0, 200]);
```

### The golden rule

**Drive every animation from `useCurrentFrame()`.** Remotion renders frames in any order, in parallel browser tabs. Anything based on real time (CSS `animation`, `transition`, `@keyframes`, `setTimeout`) will flicker or be wrong.

Read:
- [Animating properties](https://www.remotion.dev/docs/animating-properties)
- [`interpolate()`](https://www.remotion.dev/docs/interpolate) (includes a short video explainer)
- [`spring()`](https://www.remotion.dev/docs/spring)
- [`Easing`](https://www.remotion.dev/docs/easing)
- [Don't use CSS animations](https://www.remotion.dev/docs/troubleshooting/css-animations)

---

## 5. Assets: images, fonts, audio, video

### The `public/` folder and `staticFile()`

Put assets in `public/` (next to `package.json`) and reference them with `staticFile()`. Plain string paths are not used in Remotion.

```jsx
import {Img, staticFile} from 'remotion';

export const Logo = () => <Img src={staticFile('logo.png')} />;
```

### Use Remotion's tags, not the native ones

| Instead of | Use |
|---|---|
| `<img>` | [`<Img>`](https://www.remotion.dev/docs/img) (waits for the image to load before the frame is captured) |
| `<video>` | [`<Video>` from `@remotion/media`](https://www.remotion.dev/docs/media/video) |
| `<audio>` | [`<Audio>` from `@remotion/media`](https://www.remotion.dev/docs/media/audio) |

```jsx
import {Audio, Video} from '@remotion/media';
import {staticFile} from 'remotion';

export const WithMedia = () => (
  <>
    <Video src={staticFile('video.mp4')} />
    <Audio src={staticFile('music.mp3')} volume={0.2} loop />
  </>
);
```

Notes:
- The docs describe `<Audio>` and `<Video>` from `@remotion/media` as the recommended components for new code. The older HTML5-based ones are now named `<Html5Audio>` and `<Html5Video>`.
- Volume can be a number or calculated from the frame with `interpolate()`, for example `volume={interpolate(frame, [0, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}`.
- `trimBefore` and `durationInFrames` select a part of the file; `playbackRate`, `loop`, `muted` and `toneFrequency` are also available. See the docs.

### Fonts

Google Fonts with a type-safe loader:

```jsx
import {loadFont} from '@remotion/google-fonts/Lobster';

const {fontFamily} = loadFont('normal', {weights: ['400'], subsets: ['latin']});

export const Title = () => <h1 style={{fontFamily}}>Hello</h1>;
```

Passing `weights` and `subsets` keeps the download small. The docs state that these options will be required from Remotion 5.0 (this repository calls `loadFont()` without arguments, which works in 4.x).

Local fonts and CSS fonts are covered on the fonts page.

### CSS

Import a `.css` file next to your source files with `import './style.css'`. TailwindCSS is supported through a separate package.

Read:
- [Importing assets](https://www.remotion.dev/docs/assets)
- [`staticFile()`](https://www.remotion.dev/docs/staticfile)
- [Video and audio overview](https://www.remotion.dev/docs/using-audio)
- [`<Audio>`](https://www.remotion.dev/docs/media/audio) and [`<Video>`](https://www.remotion.dev/docs/media/video)
- [Using fonts](https://www.remotion.dev/docs/fonts) and [`loadFont()` for Google Fonts](https://www.remotion.dev/docs/google-fonts/load-font)
- [TailwindCSS](https://www.remotion.dev/docs/tailwind)

---

## 6. Props and dynamic data

Props make one video template produce many videos.

### Default props and input props

```jsx
// MyComponent.jsx
export const MyComponent = ({title, color}) => (
  <h1 style={{color}}>{title}</h1>
);
```

```jsx
// Root.jsx
<Composition
  id="my-video"
  component={MyComponent}
  durationInFrames={90}
  fps={30}
  width={1920}
  height={1080}
  defaultProps={{title: 'Hello', color: 'white'}}
/>
```

- **Default props** are used in the Studio so you can design without data.
- **Input props** are passed when rendering and override the default props.

```bash
npx remotion render my-video out/video.mp4 --props='{"title": "Hi", "color": "gold"}'
# or from a file
npx remotion render my-video out/video.mp4 --props=./props.json
```

Props must be JSON-serialisable (plain objects, strings, numbers, arrays; `Date`, `Map`, `Set` and `staticFile()` are also supported).

### Schemas and visual editing

A [Zod](https://zod.dev) schema validates props and customises the controls shown for them in the Studio. Since v4.0.516 Remotion also infers basic controls from `defaultProps`, so a schema is optional.

### `calculateMetadata()`: dynamic duration and data

Use it to set `durationInFrames`, `fps`, `width`, `height` and the final props from data, or to run code once before the render starts.

```jsx
<Composition
  id="MyComp"
  component={MyComp}
  durationInFrames={300}
  fps={30}
  width={1920}
  height={1080}
  defaultProps={{id: '1', data: null}}
  calculateMetadata={async ({props}) => {
    const response = await fetch(`https://example.com/api/${props.id}`);
    const json = await response.json();
    return {props: {...props, data: json}};
  }}
/>
```

### Loading data inside a component

If you must fetch inside a component, hold the render with `delayRender()` until the data arrives:

```jsx
import {useEffect, useState} from 'react';
import {useDelayRender} from 'remotion';

export const MyVideo = () => {
  const [data, setData] = useState(null);
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    fetch('http://example.com/api')
      .then((r) => r.json())
      .then((json) => {
        setData(json);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
  }, []);

  return <div>{data ? JSON.stringify(data) : null}</div>;
};
```

Create the handle once (in `useState`), call `continueRender()` when done, and `cancelRender()` if it fails. Remotion renders in several tabs, so prefer `calculateMetadata()` to avoid fetching many times.

Read:
- [Passing props](https://www.remotion.dev/docs/passing-props)
- [Parameterized videos (overview)](https://www.remotion.dev/docs/parameterized-rendering)
- [Defining a schema](https://www.remotion.dev/docs/schemas)
- [`calculateMetadata()`](https://www.remotion.dev/docs/calculate-metadata)
- [Data fetching](https://www.remotion.dev/docs/data-fetching)
- [`delayRender()` and `continueRender()`](https://www.remotion.dev/docs/delay-render)

---

## 7. The Studio

The Studio is Remotion's preview and editing environment. It shows your compositions, a timeline, a props editor, and lets you render from the browser.

```bash
npx remotion studio src/index.js
# or, with the script in this repo
npm run dev
```

It starts a server on port `3000` (or the next free port) and opens your browser.

Useful flags: `--port`, `--props`, `--public-dir`, `--no-open`, `--log`.

Read:
- [Starting the Studio](https://www.remotion.dev/docs/studio)
- [`npx remotion studio`](https://www.remotion.dev/docs/cli/studio)

---

## 8. Rendering

### From the Studio

Choose a composition, click the render button, pick your settings, and confirm.

### From the command line

```bash
npx remotion render src/index.js MyComposition out/video.mp4
```

If you leave out the composition id, Remotion shows a picker (in an interactive terminal).

Common flags:

| Flag | Purpose |
|---|---|
| `--props` | Input props as JSON or a path to a JSON file |
| `--codec` | `h264` (default), `h265`, `vp8`, `vp9`, `av1`, `prores`, `gif`, `mp3`, `aac`, `wav` and more |
| `--crf` | Quality vs file size; lower is better quality (H.264 default is 18) |
| `--scale` | Scale the output (a 1280×720 composition at `--scale=1.5` becomes 1920×1080) |
| `--frames` | Render a subset, e.g. `0-99`, `100-` |
| `--image-format` | `jpeg` (default, fastest) or `png` (needed for transparency) |
| `--sequence` | Output an image sequence instead of a video |
| `--muted` | Render without audio |
| `--concurrency` | How many browser tabs render in parallel |
| `--timeout` | How long a frame may take before a `delayRender()` times out (ms) |
| `--log` | `verbose` for debugging |

### Still images

```bash
npx remotion still src/index.js MyComposition out/frame.png --frame=30
```

Output formats: `png` (default), `jpeg`, `webp`, `pdf`. A negative `--frame` counts from the end (`-1` is the last frame). To use a still as a deliverable on its own, register it with the [`<Still />`](https://www.remotion.dev/docs/stills) component.

### Config file

Persist options in a `remotion.config.ts` at the project root (it applies to CLI commands such as `remotion studio` and `remotion render`, not to the Node.js rendering APIs):

```ts
import {Config} from '@remotion/cli/config';

Config.setConcurrency(8);
Config.setCodec('h265');
Config.setPixelFormat('yuv444p');
```

The docs describe this file as `remotion.config.ts`. A command-line flag takes precedence over the config file.

### Special outputs

- **GIF:** `--codec=gif`; reduce the frame rate with `--every-nth-frame`.
- **Transparent video:** render PNG frames with `--image-format=png`, then `--codec=vp8` with `--pixel-format=yuva420p` for WebM, or `--codec=prores` with a `4444` profile and `--pixel-format=yuva444p10le` for editing software.
- **Audio only:** `--codec=mp3`, `aac` or `wav`.

### Rendering at scale

- **Node.js and Bun APIs** (`@remotion/renderer`) for server-side rendering.
- **AWS Lambda** (`@remotion/lambda`) renders many parts in parallel for fast cloud rendering.
- **GitHub Actions** and **Docker** are supported through the SSR guides.
- **`@remotion/player`** embeds a live, editable Remotion video in any React app without rendering it.

Read:
- [Render your video](https://www.remotion.dev/docs/render)
- [`npx remotion render`](https://www.remotion.dev/docs/cli/render) and [`npx remotion still`](https://www.remotion.dev/docs/cli/still)
- [Configuration file](https://www.remotion.dev/docs/config)
- [Encoding guide](https://www.remotion.dev/docs/encoding): codecs, CRF, bitrate, audio codecs, file extensions
- [Still images](https://www.remotion.dev/docs/stills)
- [Rendering GIFs](https://www.remotion.dev/docs/render-as-gif)
- [Rendering transparent videos](https://www.remotion.dev/docs/transparent-videos)
- [Server-side rendering overview](https://www.remotion.dev/docs/ssr)
- [Remotion Lambda](https://www.remotion.dev/docs/lambda)
- [Remotion Player](https://www.remotion.dev/docs/player)

---

## 9. Beyond the basics

| Need | Package | Docs |
|---|---|---|
| Transitions between scenes | `@remotion/transitions` (`<TransitionSeries>`) | [docs](https://www.remotion.dev/docs/transitions) |
| SVG shapes | `@remotion/shapes` | [docs](https://www.remotion.dev/docs/shapes) |
| 3D scenes (React Three Fiber) | `@remotion/three` | [docs](https://www.remotion.dev/docs/three) |
| Subtitles and captions | `@remotion/captions` | [docs](https://www.remotion.dev/docs/captions) |
| Audio visualisation (bars, waveforms) | `@remotion/media-utils` | [docs](https://www.remotion.dev/docs/audio/visualization) |
| Google Fonts | `@remotion/google-fonts` | [docs](https://www.remotion.dev/docs/google-fonts/load-font) |
| TailwindCSS | `@remotion/tailwind-v4` | [docs](https://www.remotion.dev/docs/tailwind) |

Install official packages with `npx remotion add <package>` (shown on each package's page), and keep all `@remotion/*` packages on the same version as `remotion`.

---

## 10. Debugging and common mistakes

### Flicker or choppy video

Two causes, per the docs:
1. **Multi-threading issue:** something animates independently of `useCurrentFrame()` (CSS animations, timers, state that depends on the order frames render in). Fix it by deriving everything from the frame. `--concurrency=1` can hide the problem but is slower and doesn't guarantee correct timing.
2. **Assets not loaded:** use `<Img>`, `<Video>`, `<Audio>`, load data with `delayRender()` (or `calculateMetadata()`), wait for fonts, and avoid `background-image` for important images.

Read: [Flickering](https://www.remotion.dev/docs/flickering), with a [video explainer on avoiding this common mistake](https://www.youtube.com/watch?v=M7BOPECeqV8).

### Timeout: "A delayRender() was called but not cleared after 28000ms"

Causes: `continueRender()` was never called, a network asset is unreachable, too high a `--concurrency` for the machine, or a large video that takes too long to download. Fixes: clear every handle, add a label to find which one (`delayRender('Fetching data...')`), reduce concurrency, or raise `--timeout`.

Read: [Debugging timeouts](https://www.remotion.dev/docs/timeout)

### Other habits to build

- Call `delayRender()` inside components, never at the top level of a module, and create the handle once.
- Never use `Math.random()` for visual randomness; Remotion provides a deterministic [`random()`](https://www.remotion.dev/docs/random).
- Keep component output identical for the same frame, no matter how many times it is called.
- Preview often in the Studio, and use single-frame stills (`npx remotion still ... --frame=N`) to check a moment quickly.

---

## 11. Tutorial: build a small video step by step

Goal: a 5-second title video that fades in, bounces a heading in, shows a subtitle, and fades out.

### Step 1. Register the composition

`src/Root.jsx`:

```jsx
import React from 'react';
import {Composition} from 'remotion';
import {Title} from './Title';

export const RemotionRoot = () => (
  <Composition
    id="Title"
    component={Title}
    durationInFrames={150}   // 5 s at 30 fps
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{heading: 'Hello Remotion', subtitle: 'Made with React'}}
  />
);
```

### Step 2. Write the component

`src/Title.jsx`:

```jsx
import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

const Heading = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const scale = spring({frame, fps, config: {damping: 12}}); // small bounce
  const opacity = interpolate(frame, [0, 15], [0, 1], clamp);

  return (
    <h1 style={{fontSize: 140, margin: 0, opacity, transform: `scale(${scale})`}}>
      {text}
    </h1>
  );
};

const Subtitle = ({text}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1], clamp);
  const translateY = interpolate(frame, [0, 20], [40, 0], clamp);

  return (
    <p style={{fontSize: 56, margin: 0, opacity, transform: `translateY(${translateY}px)`}}>
      {text}
    </p>
  );
};

export const Title = ({heading, subtitle}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  // Fade the whole scene out during the last 20 frames
  const fadeOut = interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0], clamp);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1e1e1e',
        color: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'sans-serif',
        opacity: fadeOut,
      }}
    >
      <Heading text={heading} />
      {/* The subtitle's own frame starts at 0 when the sequence begins */}
      <Sequence from={30}>
        <Subtitle text={subtitle} />
      </Sequence>
    </AbsoluteFill>
  );
};
```

### Step 3. Preview

```bash
npm run dev
```

Pick **Title** in the sidebar, scrub the timeline, and edit the props to try other text.

### Step 4. Add sound

Put `pop.mp3` in `public/` and install `@remotion/media` (this repository does not have it yet), then inside the `Title` component:

```jsx
import {Audio} from '@remotion/media';
import {staticFile} from 'remotion';

<Sequence from={0}>
  <Audio src={staticFile('pop.mp3')} volume={0.6} />
</Sequence>
```

### Step 5. Check one frame, then render

```bash
npx remotion still src/index.js Title out/check.png --frame=45
npx remotion render src/index.js Title out/title.mp4
```

Change the text without editing code:

```bash
npx remotion render src/index.js Title out/other.mp4 --props='{"heading":"Another video","subtitle":"Same template"}'
```

### Next exercises

- Replace the manual fade-out with [`<TransitionSeries>`](https://www.remotion.dev/docs/transitions) between two title scenes.
- Load a Google Font with `loadFont()`.
- Make the duration depend on the text length with `calculateMetadata()`.
- Add a Zod schema so the heading and colours are editable with controls in the Studio.

---

## 12. How this repository uses Remotion

| Remotion concept | Where it appears in this repo |
|---|---|
| Entry point and root | `src/index.js`, `src/Root.jsx` |
| Compositions | `Intro`, `LinkedList` and the `docs` folder of component screenshots in `src/Root.jsx` |
| Frame-driven typing and cursor | `src/lib/CodeBlock.jsx`, `src/Intro.jsx` (characters revealed from `useCurrentFrame()`) |
| `interpolate()` and `Easing` | `src/lib/anim.js`, `src/videos/LinkedList.jsx` (movement, fades, arrow drawing) |
| `<Sequence>` and scenes | `src/lib/layout.jsx` (`SceneSeries`), `src/lib/Scene.jsx` |
| Audio | `src/lib/CodeBlock.jsx` (`TypingSound`), sounds in `public/` |
| Fonts | `src/lib/theme.js` (`@remotion/google-fonts/JetBrainsMono`) |
| Stills for documentation | `scripts/render_doc_images.mjs`, `src/docs/stills.jsx` |

Notes specific to this repository:
- The code imports `Audio` and `Sequence` from `remotion`. The current docs call the HTML5 audio component `<Html5Audio>` and recommend `<Audio>` from `@remotion/media` for new code. The `Audio` import from `remotion` renders correctly in this project; `@remotion/media` has not been tried here.
- `loadFont()` is called without `weights` and `subsets`, which the docs say will be required from Remotion 5.0. Add them when you upgrade.
- See [COMPONENTS.md](COMPONENTS.md) for the reusable video components built on top of Remotion.

---

## 13. Learning path and all references

### Suggested order

1. [The fundamentals](https://www.remotion.dev/docs/the-fundamentals) and [Basics](https://www.remotion.dev/docs/basics)
2. [Compositions](https://www.remotion.dev/docs/compositions) and [Terminology](https://www.remotion.dev/docs/terminology/)
3. [Animating properties](https://www.remotion.dev/docs/animating-properties), then [`interpolate()`](https://www.remotion.dev/docs/interpolate) and [`spring()`](https://www.remotion.dev/docs/spring)
4. [`<Sequence>`](https://www.remotion.dev/docs/sequence) and [`<Series>`](https://www.remotion.dev/docs/series)
5. [Importing assets](https://www.remotion.dev/docs/assets), [Video and audio](https://www.remotion.dev/docs/using-audio), [Fonts](https://www.remotion.dev/docs/fonts)
6. [Passing props](https://www.remotion.dev/docs/passing-props) and [`calculateMetadata()`](https://www.remotion.dev/docs/calculate-metadata)
7. [Render your video](https://www.remotion.dev/docs/render) and the [Encoding guide](https://www.remotion.dev/docs/encoding)
8. [Flickering](https://www.remotion.dev/docs/flickering) and [Timeouts](https://www.remotion.dev/docs/timeout) (read these before you hit the problems)
9. Specialised topics: [transitions](https://www.remotion.dev/docs/transitions), [shapes](https://www.remotion.dev/docs/shapes), [3D](https://www.remotion.dev/docs/three), [captions](https://www.remotion.dev/docs/captions), [audio visualisation](https://www.remotion.dev/docs/audio/visualization)
10. Scaling and delivery: [SSR](https://www.remotion.dev/docs/ssr), [Lambda](https://www.remotion.dev/docs/lambda), [Player](https://www.remotion.dev/docs/player)

### Reference by topic

**Getting started and concepts**
- [The fundamentals](https://www.remotion.dev/docs/the-fundamentals)
- [Basics](https://www.remotion.dev/docs/basics)
- [Terminology](https://www.remotion.dev/docs/terminology/)
- [Compositions](https://www.remotion.dev/docs/compositions)
- [API overview](https://www.remotion.dev/docs/api)

**Components and hooks**
- [`<Composition>`](https://www.remotion.dev/docs/composition)
- [`<AbsoluteFill>`](https://www.remotion.dev/docs/absolute-fill)
- [`<Sequence>`](https://www.remotion.dev/docs/sequence)
- [`<Series>`](https://www.remotion.dev/docs/series)
- [`<Img>`](https://www.remotion.dev/docs/img)
- [`<Audio>` (`@remotion/media`)](https://www.remotion.dev/docs/media/audio)
- [`<Html5Audio>`](https://www.remotion.dev/docs/html5-audio)
- [`<Html5Video>`](https://www.remotion.dev/docs/html5-video)
- [`useCurrentFrame()`](https://www.remotion.dev/docs/use-current-frame)
- [`useVideoConfig()`](https://www.remotion.dev/docs/use-video-config)
- [`staticFile()`](https://www.remotion.dev/docs/staticfile)

**Animation**
- [Animating properties](https://www.remotion.dev/docs/animating-properties)
- [`interpolate()`](https://www.remotion.dev/docs/interpolate)
- [`spring()`](https://www.remotion.dev/docs/spring)
- [`Easing`](https://www.remotion.dev/docs/easing)
- [Don't use CSS animations](https://www.remotion.dev/docs/troubleshooting/css-animations)

**Assets and media**
- [Importing assets](https://www.remotion.dev/docs/assets)
- [Video and audio](https://www.remotion.dev/docs/using-audio)
- [Using fonts](https://www.remotion.dev/docs/fonts)
- [`loadFont()` (Google Fonts)](https://www.remotion.dev/docs/google-fonts/load-font)
- [TailwindCSS](https://www.remotion.dev/docs/tailwind)

**Props and data**
- [Passing props](https://www.remotion.dev/docs/passing-props)
- [Parameterized videos](https://www.remotion.dev/docs/parameterized-rendering)
- [Defining a schema](https://www.remotion.dev/docs/schemas)
- [`calculateMetadata()`](https://www.remotion.dev/docs/calculate-metadata)
- [Data fetching](https://www.remotion.dev/docs/data-fetching)
- [`delayRender()`](https://www.remotion.dev/docs/delay-render)

**Studio, CLI and configuration**
- [Starting the Studio](https://www.remotion.dev/docs/studio)
- [`npx remotion studio`](https://www.remotion.dev/docs/cli/studio)
- [`npx remotion render`](https://www.remotion.dev/docs/cli/render)
- [`npx remotion still`](https://www.remotion.dev/docs/cli/still)
- [Configuration file](https://www.remotion.dev/docs/config)

**Rendering and output**
- [Render your video](https://www.remotion.dev/docs/render)
- [Encoding guide](https://www.remotion.dev/docs/encoding)
- [Still images](https://www.remotion.dev/docs/stills)
- [Rendering GIFs](https://www.remotion.dev/docs/render-as-gif)
- [Transparent videos](https://www.remotion.dev/docs/transparent-videos)
- [Server-side rendering](https://www.remotion.dev/docs/ssr)
- [Remotion Lambda](https://www.remotion.dev/docs/lambda)
- [Remotion Player](https://www.remotion.dev/docs/player)

**Packages**
- [`@remotion/transitions`](https://www.remotion.dev/docs/transitions)
- [`@remotion/shapes`](https://www.remotion.dev/docs/shapes)
- [`@remotion/three`](https://www.remotion.dev/docs/three)
- [Captions](https://www.remotion.dev/docs/captions)
- [Audio visualisation](https://www.remotion.dev/docs/audio/visualization)

**Troubleshooting**
- [Flickering](https://www.remotion.dev/docs/flickering)
- [Debugging timeouts](https://www.remotion.dev/docs/timeout)
- [Don't use CSS animations](https://www.remotion.dev/docs/troubleshooting/css-animations)

**Licensing**
- [License and terms](https://www.remotion.dev/docs/license): Remotion is free for some uses; companies may need a paid licence, so check before using it commercially.

**Community and source**
- [Remotion on GitHub](https://github.com/remotion-dev/remotion): source code and issue tracker
- [Remotion Discord](https://remotion.dev/discord): ask questions and share projects
- [Report an issue or suggest a doc page](https://remotion.dev/issue)
- [Still template](https://github.com/remotion-dev/template-still) and [Three.js template](https://github.com/remotion-dev/template-three)

**Videos from the Remotion team**
- [How to `interpolate()`](https://www.youtube.com/watch?v=sff_CdWw_-c)
- [Avoid this common mistake in Remotion (flickering)](https://www.youtube.com/watch?v=M7BOPECeqV8)
- [Integrate Remotion Lambda into your app](https://youtu.be/dQyPUasZY7I)
