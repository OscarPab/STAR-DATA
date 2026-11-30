import React from 'react';
import Hero from '../components/Hero/Hero';
import AboutDatabase from '../components/AboutDatabase/AboutDatabase';
import StarSearch from '../components/StarSearch/StarSearch';
import InfoSection from '../components/InfoSection/InfoSection';
import HowItWorks from '../components/HowItWorks/HowItWorks';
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
      <InfoSection />
      <HowItWorks />
      <AboutDatabase />
    </>
  );
};

export default Home;
