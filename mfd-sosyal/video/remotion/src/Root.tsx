import React from 'react';
import {Composition} from 'remotion';
import {HedefFiyat, HEDEF_FIYAT_FRAMES} from './videos/HedefFiyat';
import {BilesikGetiri, BILESIK_FRAMES} from './videos/BilesikGetiri';
import {BilesikReels, BILESIK_REELS_FRAMES} from './videos/BilesikReels';
import {KayipMatematigi, KAYIP_FRAMES} from './videos/KayipMatematigi';
import {Nasdaq23, NASDAQ_FRAMES} from './videos/Nasdaq23';
import {DevreKesici, DEVRE_FRAMES} from './videos/DevreKesici';
import {KrediKarti, KART_FRAMES} from './videos/KrediKarti';
import {Karsilastirma, KARSI_FRAMES} from './videos/Karsilastirma';
import {Buffett, BUFFETT_FRAMES} from './videos/Buffett';
import {FonKrizi, FON_FRAMES} from './videos/FonKrizi';
import {AsgariUcret, ASGARI_FRAMES} from './videos/AsgariUcret';
import {BitcoinDongu, BTC_FRAMES} from './videos/BitcoinDongu';
import {KuantumBitcoin, KUANTUM_FRAMES} from './videos/KuantumBitcoin';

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
    <Composition
      id="KayipMatematigi"
      component={KayipMatematigi}
      durationInFrames={KAYIP_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Nasdaq23"
      component={Nasdaq23}
      durationInFrames={NASDAQ_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DevreKesici"
      component={DevreKesici}
      durationInFrames={DEVRE_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="KrediKarti"
      component={KrediKarti}
      durationInFrames={KART_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Karsilastirma"
      component={Karsilastirma}
      durationInFrames={KARSI_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Buffett"
      component={Buffett}
      durationInFrames={BUFFETT_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="FonKrizi"
      component={FonKrizi}
      durationInFrames={FON_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="AsgariUcret"
      component={AsgariUcret}
      durationInFrames={ASGARI_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BitcoinDongu"
      component={BitcoinDongu}
      durationInFrames={BTC_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="KuantumBitcoin"
      component={KuantumBitcoin}
      durationInFrames={KUANTUM_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
