import React from 'react'
import Breadcrumb from '../../Components/shared/BreadCrumb'
import OurMenus from '../../Components/shared/OurMenus'
import BookATable from '../../Components/shared/BookATable'


const Menus: React.FC = () => {
  return (
    <>
    <Breadcrumb title="Menus" paths={[{ name: 'Home', url: '/' }, { name: 'Menus' }]} />
    <OurMenus/>
    <BookATable/>
    </>
  )
}

export default Menus