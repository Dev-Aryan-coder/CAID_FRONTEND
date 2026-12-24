/** Animations follow the computer's own setting until someone chooses with the switch in the sidebar.
 *  index.html sets the first value before anything is drawn. */
export const motionOn = () => document.documentElement.dataset.motion !== 'off';

export function setMotion(on) {
  document.documentElement.dataset.motion = on ? 'on' : 'off';
  localStorage.setItem('caid-motion', on ? 'on' : 'off');
}
