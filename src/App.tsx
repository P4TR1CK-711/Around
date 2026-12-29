import { PersonaBar } from './components/PersonaBar';
import { Toaster } from './components/Toast';
import { useEffect } from 'react';
import { useStore } from './lib/store';
import { NavProvider, useNav } from './nav';
import { screens } from './screens';
import s from './App.module.css';

function Stage() {
  const { slug, transition, go } = useNav();
  const { loggedOut } = useStore();
  // Nach dem Abmelden zeigt auch „Zurück“ im Browser keine persönlichen Screens mehr.
  const locked = loggedOut && !/^(a[1-4]|01|02|b\d|p1|lesehilfe|nutzungsbedingungen|datenschutz)/.test(slug);
  useEffect(() => {
    if (locked) go('a1-start', 'none');
  }, [locked, go]);
  if (locked) return null;
  const Screen = screens[slug];
  return (
    <main className={s.stage}>
      {Screen ? (
        <div className={s.frame}>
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
  );
}

export const App = () => (
  <NavProvider>
    <Stage />
    <Toaster />
  </NavProvider>
);
