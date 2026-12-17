import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import Param from './Param.vue';
import ParamSection from './ParamSection.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Param', Param);
    app.component('ParamSection', ParamSection);
  },
} satisfies Theme;
