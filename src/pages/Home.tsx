import React from 'react';
import Hero from '../components/Hero/Hero';
import AboutDatabase from '../components/AboutDatabase/AboutDatabase';
import StarSearch from '../components/StarSearch/StarSearch';
import InfoSection from '../components/InfoSection/InfoSection';
import HowItWorks from '../components/HowItWorks/HowItWorks';
import { StarData } from '../types';

interface HomeProps {
  starData: StarData | null;
  onSearch: (starName: string) => Promise<void>;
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
      <AboutDatabase /> {/* Reemplaza HypatiaInfo por AboutDatabase */}
    </>
  );
};

export default Home;