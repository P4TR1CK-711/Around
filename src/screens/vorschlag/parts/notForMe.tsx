import { useEffect, type ComponentType } from 'react';
import { currentProposal, personById, useStore } from '../../../lib/store';

/** Ansichten über „die andere Person“ gibt es für einen selbst nicht: dann zu den eigenen Aktivitäten. */
export function notForMe(Screen: ComponentType): ComponentType {
  return function Guard() {
    const state = useStore();
    const p = currentProposal(state);
    const me = !!p && !!personById(p.personId, state)?.me;
    useEffect(() => {
      if (me) location.replace('#/16-deine-naechsten-aktivitaeten');
    }, [me]);
    return me ? null : <Screen />;
  };
}
