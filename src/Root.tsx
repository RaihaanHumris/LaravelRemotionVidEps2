import React from 'react';
import { Composition } from 'remotion';
import { Main, SHOW_SAFE_GUIDES } from './Main';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LaravelBladePortrait"
        component={Main}
        durationInFrames={1860}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          showSafeGuides: SHOW_SAFE_GUIDES,
          audioSrc: null,
        }}
      />
    </>
  );
};
