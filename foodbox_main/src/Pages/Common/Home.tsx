import React, { useEffect, useState } from 'react';
import HeroSection from '../../Components/shared/HeroSection'
import Welcome from '../../Components/shared/Welcome'
import PrivateDinner from '../../Components/shared/PrivateDinner'
import OurMenus from '../../Components/shared/OurMenus'
import Testimonials from '../../Components/shared/Testimonials'
import OurChefs from '../../Components/shared/OurChefs'
import RecentBlog from '../../Components/shared/RecentBlog'
import Booking from '../../Components/shared/Booking'
import SelectCity from '../../Components/shared/SelectCity';
import ModalWrapper from '../../Components/shared/ModalWrapper';

const Home: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [showCityModal, setShowCityModal] = useState(false);

  useEffect(() => {
  const cityFromStorage = localStorage.getItem('selectedCity');
  if (cityFromStorage && cityFromStorage.trim() !== "") {
    setSelectedCity(cityFromStorage);
    setShowCityModal(false);
  } else {
    setShowCityModal(true);
  }
}, []);


  const handleCitySelect = (city: string) => {
    localStorage.setItem('selectedCity', city);
    setSelectedCity(city);
    setShowCityModal(false);
  };

  return (
    <>
      <HeroSection/>
      <ModalWrapper isOpen={showCityModal} onClose={() => setShowCityModal(false)}>
        <SelectCity onCitySelect={handleCitySelect} />
      </ModalWrapper>
      
          <Welcome />
          {/* You can uncomment any additional sections below as needed */}
          {/* <PrivateDinner /> */}
          <OurMenus />
          <Testimonials />
          {/* <OurChefs /> */}
          {/* <RecentBlog /> */}
          {/* <Booking /> */}
    

    </>
  )
}

export default Home
