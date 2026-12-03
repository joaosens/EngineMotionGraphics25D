import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { loadFont as loadAnton } from '@remotion/google-fonts/Anton';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadSilkscreen } from '@remotion/google-fonts/Silkscreen';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadFiraCode } from '@remotion/google-fonts/FiraCode';

const montserrat = loadMontserrat('normal', {
  weights: ['700', '800', '900'],
  subsets: ['latin', 'latin-ext'],
});

const anton = loadAnton('normal', {
  weights: ['400'],
  subsets: ['latin', 'latin-ext'],
});

const jetbrainsMono = loadJetBrainsMono('normal', {
  weights: ['400', '600', '700'],
  subsets: ['latin', 'latin-ext'],
});

const silkscreen = loadSilkscreen('normal', {
  weights: ['400', '700'],
  subsets: ['latin', 'latin-ext'],
});

const inter = loadInter('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin', 'latin-ext'],
});

const firaCode = loadFiraCode('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin', 'latin-ext'],
});

export const FONTS = {
  display: montserrat.fontFamily,
  impact: anton.fontFamily,
  mono: jetbrainsMono.fontFamily,
  code: firaCode.fontFamily,
  pixel: silkscreen.fontFamily,
  ui: inter.fontFamily,
} as const;

export const waitForAllFonts = () =>
  Promise.all([
    montserrat.waitUntilDone(),
    anton.waitUntilDone(),
    jetbrainsMono.waitUntilDone(),
    silkscreen.waitUntilDone(),
    inter.waitUntilDone(),
    firaCode.waitUntilDone(),
  ]);
