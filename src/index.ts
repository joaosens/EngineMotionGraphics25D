import './styles/global.css';
import './styles/fonts';
import { registerRoot } from 'remotion';
import { RemotionRoot } from './Root';
import { syncEngineCssVariables } from './engine/config';

syncEngineCssVariables();
registerRoot(RemotionRoot);
