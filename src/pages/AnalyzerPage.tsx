import React from 'react';
import StarSearch from '../components/StarSearch/StarSearch';
import { StarRecord } from '../types';

interface AnalyzerPageProps {
  starData: StarRecord | null;
  onSearch: (starName: string, forceLive?: boolean) => Promise<boolean>;
  loading: boolean;
  error: string | null;
}

const AnalyzerPage: React.FC<AnalyzerPageProps> = ({
  starData,
  onSearch,
  loading,
  error,
}) => {
  return (
    <div className="analyzer-page">
      <StarSearch
        starData={starData}
        onSearch={onSearch}
        loading={loading}
        error={error}
      />
    </div>
  );
};

export default AnalyzerPage;
