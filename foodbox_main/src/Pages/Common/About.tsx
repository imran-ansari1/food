import React from 'react'
import Breadcrumb from '../../Components/shared/BreadCrumb'
import AboutHighlights from '../../Components/shared/AboutHighlights'
import Booking from '../../Components/shared/Booking'
import Testimonials from '../../Components/shared/Testimonials'

const About: React.FC = () => {
  return (
    <div>
      <Breadcrumb title="About Us" paths={[{ name: 'Home', url: '/about' }, { name: 'About' }]} />
      <AboutHighlights/>
      <Booking/>
      <Testimonials/>
    </div>
  )
}

export default About