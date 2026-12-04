import './site/redesign.css';
import './site/redesignHomeMotion.css';
import './site/referenceEffects.css';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, FileCheck, Info, Menu, Moon, Play, Sun, createIcons } from 'lucide';
import { applyMetadata } from './site/metadata.js';
import { loadRoute } from './site/redesignRoutes.js';
import { bindShell, renderShell } from './site/redesignShell.js';
import { bindReferenceEffects } from './site/referenceEffects.js';

const icons = { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, FileCheck, Info, Menu, Moon, Play, Sun };
const refreshIcons = () => createIcons({ icons, attrs: { 'stroke-width': 1.6 } });

async function init() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const page = await loadRoute(path);
  applyMetadata(path);
  document.querySelector('#app').innerHTML = renderShell(path, page.render());
  refreshIcons();
  bindShell();
  page.bind?.(refreshIcons);
  bindReferenceEffects(path);
  if (location.hash) {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* Use the raw fragment when it is malformed. */ }
    document.getElementById(id)?.scrollIntoView();
  }
}

init();
