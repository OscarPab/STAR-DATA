import React from 'react';
import Hero from '../components/Hero/Hero';
import StarSearch from '../components/StarSearch/StarSearch';
import DidacticGuide from '../components/DidacticGuide/DidacticGuide';
import InfoSection from '../components/InfoSection/InfoSection';
import HowItWorks from '../components/HowItWorks/HowItWorks';
import AboutDatabase from '../components/AboutDatabase/AboutDatabase';
import { StarRecord } from '../types';

interface HomeProps {
  starData: StarRecord | null;
  onSearch: (starName: string, forceLive?: boolean) => Promise<boolean>;
  loading: boolean;
  error: string | null;
}

const Home: React.FC<HomeProps> = ({ starData, onSearch, loading, error }) => {
  return (
    <>
      <Hero />
      <StarSearch
        starData={starData}
        onSearch={onSearch}
        loading={loading}
        error={error}
      />
      <DidacticGuide />
      <InfoSection />
      <HowItWorks />
      <AboutDatabase />
    </>
  );
};

export default Home;
