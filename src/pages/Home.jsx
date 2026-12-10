import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, onValue } from "firebase/database";
import Hero from '../components/HomeAssets/Hero';
import About from '../components/HomeAssets/About';
import Projects from '../components/HomeAssets/Projects';
import TechStack from '../components/HomeAssets/TechStack';
import EducationalJourney from '../components/HomeAssets/EducationalJourney';
import AcademicGrades from '../components/HomeAssets/AcademicGrades';


function Home() {
  const [portfolioData, setPortfolioData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const portfolioRef = ref(db, 'portfolioData');
    
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('Firebase timeout — loading with default data.');
        setLoading(false);
      }
    }, 5000);

    const unsubscribe = onValue(
      portfolioRef,
      (snapshot) => {
        clearTimeout(timeout);
        const data = snapshot.val();
        if (data) setPortfolioData(data);
        setLoading(false);
      },
      (error) => {
        clearTimeout(timeout);
        console.error('Firebase read failed:', error);
        setLoading(false);
      }
    );

    return () => { clearTimeout(timeout); unsubscribe(); };
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#0A0A0A]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          <span className="text-xs text-[#555] font-medium">Loading portfolio</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Hero 
        data={portfolioData?.profileData} 
        profilePic={portfolioData?.profilePic} 
        resumePdf={portfolioData?.resumePdf}
      />
      <About 
        data={portfolioData?.profileData}
        aboutData={portfolioData?.aboutData}
      />
      <Projects 
        projects={portfolioData?.projectsData} 
      />
      <TechStack 
        stack={portfolioData?.profileData?.techStack} 
        learning={portfolioData?.profileData?.currentlyLearning} 
      />
      <EducationalJourney 
        education={portfolioData?.educationData} 
      />

  <AcademicGrades
  yearData={portfolioData?.profileData?.yearData}
  semesterData={portfolioData?.profileData?.semesterData}
/>
    </div>
  );
}

export default Home;