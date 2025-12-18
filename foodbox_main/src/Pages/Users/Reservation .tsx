import React from 'react'
import Breadcrumb from '../../Components/shared/BreadCrumb'
import BookATable from '../../Components/shared/BookATable'
import PrivateDinner from '../../Components/shared/PrivateDinner'

const Reservation: React.FC = () => {
  return (
    <>
      <Breadcrumb title="Reservation" paths={[{ name: 'Home', url: '/' }, { name: 'Reservation' }]} />
      <div className='m-20 mt-0'><BookATable/></div>
      <div className='m'><PrivateDinner/></div>
    </>
  )
}

export default Reservation 