import { createContext, useContext } from 'react';

/**
 * Lets any screen ask to go back to the start page. The app counts each request (homeTick) and the
 * signed-in shell answers it by confirming and signing the student out.
 */
export const HomeContext = createContext<{ requestHome: () => void; homeTick: number }>({ requestHome: () => {}, homeTick: 0 });
export const useHome = () => useContext(HomeContext);