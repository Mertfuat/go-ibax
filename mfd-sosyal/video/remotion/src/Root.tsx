import React from 'react';
import {Composition} from 'remotion';
import {HedefFiyat, HEDEF_FIYAT_FRAMES} from './videos/HedefFiyat';
import {BilesikGetiri, BILESIK_FRAMES} from './videos/BilesikGetiri';
import {BilesikReels, BILESIK_REELS_FRAMES} from './videos/BilesikReels';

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
    <Composition
      id="BilesikGetiri"
      component={BilesikGetiri}
      durationInFrames={BILESIK_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BilesikReels"
      component={BilesikReels}
      durationInFrames={BILESIK_REELS_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
