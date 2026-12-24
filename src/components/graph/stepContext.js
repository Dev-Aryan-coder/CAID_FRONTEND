import { createContext } from 'react';

/** The playback position. Boxes read it directly, so playing never rebuilds the graph. */
export const StepContext = createContext({ step: 0, onPick: () => {} });
