import React from 'react'
import Breadcrumb from '../../Components/shared/BreadCrumb'
import OurChefs from '../../Components/shared/OurChefs'
import Welcome from '../../Components/shared/Welcome'

const Chefs: React.FC = () => {
  return (
    <>
    <Breadcrumb title="Chef" paths={[{ name: 'Home', url: '/chefs' }, { name: 'Chefs' }]} />
    <OurChefs/>
<Welcome/>    
</>
  )
}

export default Chefs