import React from 'react'
import bg3 from '../../assets/bg_3.jpg'
const PrivateDinner: React.FC = () => {
  return (
    <section
  className="ftco-section ftco-intro"
  style={{ backgroundImage: `url(${bg3})` }}
>
  <div className="overlay" />
  <div className="container">
    <div className="row">
      <div className="col-md-12 text-center">
        <span>Now Booking</span>
        <h2>Private Dinners &amp; Happy Hours</h2>
      </div>
    </div>
  </div>
</section>

  )
}

export default PrivateDinner
