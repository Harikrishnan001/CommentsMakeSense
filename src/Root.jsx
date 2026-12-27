import React from "react";
import { Composition, Folder } from "remotion";
import { Intro } from "./Intro";
import { DURATION, FPS } from "./timing";
import { LinkedList, LINKED_LIST_DURATION } from "./videos/LinkedList";
import { Template, TEMPLATE_DURATION } from "./videos/Template";
import { DOC_STILLS } from "./docs/stills";

export const Root = () => (
  <>
    <Composition
      id="Intro"
      component={Intro}
      durationInFrames={DURATION}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="LinkedList"
      component={LinkedList}
      durationInFrames={LINKED_LIST_DURATION}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Folder name="templates">
      <Composition
        id="Template"
        component={Template}
        durationInFrames={TEMPLATE_DURATION}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </Folder>
    <Folder name="docs">
      {DOC_STILLS.map(([id, component, width, height]) => (
        <Composition
          key={id}
          id={id}
          component={component}
          durationInFrames={160}
          fps={FPS}
          width={width}
          height={height}
        />
      ))}
    </Folder>
  </>
);
