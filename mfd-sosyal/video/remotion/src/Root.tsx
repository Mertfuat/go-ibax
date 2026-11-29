import React from 'react';
import {Composition} from 'remotion';
import {HedefFiyat, HEDEF_FIYAT_FRAMES} from './videos/HedefFiyat';

export const Root: React.FC = () => (
  <>
    <Composition
      id="HedefFiyat"
      component={HedefFiyat}
      durationInFrames={HEDEF_FIYAT_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
