import { DesktopPanel } from './components/DesktopPanel';
import { PersonaBar } from './components/PersonaBar';
import { PhotoDialog } from './components/PhotoCrop';
import { Toaster } from './components/Toast';
import { useEffect, useState } from 'react';
import { useStore } from './lib/store';
import { NavProvider, useNav } from './nav';
import { screens } from './screens';
import s from './App.module.css';

/** Am Rechner das Handy auf die Fensterhöhe verkleinern (höchstens auf 75 %), auf dem Handy bleibt alles wie es ist. */
const passend = () => (innerWidth < 1100 ? 1 : Math.min(1, Math.max(0.75, (innerHeight - 48) / 844)));
function useZoom() {
  const [zoom, setZoom] = useState(passend);
  useEffect(() => {
    const neu = () => setZoom(passend());
    addEventListener('resize', neu);
    return () => removeEventListener('resize', neu);
  }, []);
  return zoom;
}

function Stage() {
  const zoom = useZoom();
  const { slug, transition, go } = useNav();
  const { loggedOut, persona } = useStore();
  // Nach dem Abmelden zeigt auch „Zurück“ im Browser keine persönlichen Screens mehr.
  const locked = loggedOut && !/^(a[1-4]-|01|02|b\d|p1|lesehilfe|nutzungsbedingungen|datenschutz)/.test(slug);
  useEffect(() => {
    if (locked) go('a1-start', 'none');
  }, [locked, go]);
  if (locked) return null;
  const Screen = screens[slug];
  // Das Kommunen-Dashboard ist selbst ein breiter Desktop-Screen, daneben ist kein Platz.
  const panel = slug !== 'e3-kommunen-dashboard';
  return (
    <div className={panel ? s.layout : s.allein}>
      {panel && <DesktopPanel />}
      <main className={s.stage}>
        {Screen ? (
          <div className={s.frame} style={zoom < 1 && !/dashboard/.test(slug) ? { zoom } : undefined}>
            <PersonaBar />
            <div key={slug} className={`${s.screen} ${s[transition]}`} data-screen={slug}>
              <Screen />
            </div>
          </div>
        ) : (
          <p className={s.missing}>
            Screen „{slug}“ gibt es nicht. <a href="#/a1-start">Zum Start</a>
          </p>
        )}
      </main>
    </div>
  );
}

export const App = () => (
  <NavProvider>
    <Stage />
    <Toaster />
    <PhotoDialog />
  </NavProvider>
);
