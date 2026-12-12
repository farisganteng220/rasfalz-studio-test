import React from 'react';
import { useBreakpoint } from '../utils/useBreakpoint';
import { MobileHome } from '../components/mobile/MobileHome';
import { DesktopScreen } from '../components/DesktopScreen';

export const Home: React.FC = () => {
  const isDesktop = useBreakpoint('md');
  return isDesktop ? <DesktopScreen /> : <MobileHome />;
};

export default Home;
