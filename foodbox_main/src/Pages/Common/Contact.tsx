import React from 'react'
import ContactInfo from '../../Components/shared/ContactInfo'
import ContactFormSection from '../../Components/shared/ContactFormSection'
import Breadcrumb from '../../Components/shared/BreadCrumb'

const Contact: React.FC = () => {
  return (
    <>
    <Breadcrumb title="Contact Us" paths={[{ name: 'Home', url: '/' }, { name: 'Contact Us' }]} />
      <ContactInfo />
      <ContactFormSection />
    </>
  )
}

export default Contact