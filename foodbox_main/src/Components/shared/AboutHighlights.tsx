import React from 'react';
import bgImage4 from '../../assets/bg_4.jpg';
import bgImage5 from '../../assets/bg_5.jpg';
import bgImage6 from '../../assets/bg_6.jpg';

const AboutHighlights: React.FC = () => {
  return (
    <>
      {/* Image + Text Section */}
      <section className="ftco-section ftco-no-pt ftco-no-pb">
        <div className="container">
          <div className="row d-flex">
            <div className="col-md-6 d-flex">
              <div
                className="img img-2 w-100 mr-md-2"
                style={{ backgroundImage: `url(${bgImage6})` }}
              ></div>
              <div
                className="img img-2 w-100 ml-md-2"
                style={{ backgroundImage: `url(${bgImage4})` }}
              ></div>
            </div>
            <div className="col-md-6 ftco-animate makereservation p-4 p-md-5">
              <div className="heading-section mb-5">
                <span className="subheading">This is our secrets</span>
                <h2 className="mb-4">Perfect Ingredients</h2>
                <p>
                  Far far away, behind the word mountains, far from the countries Vokalia and
                  Consonantia, there live the blind texts. Separated they live in Bookmarksgrove
                  right at the coast of the Semantics, a large language ocean.
                </p>
                <p>
                  <a href="#" className="btn btn-primary">
                    Learn more
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Counter Section */}
      <section
        className="ftco-section ftco-counter img"
        id="section-counter"
        style={{
          backgroundImage: `url(${bgImage5})`,
          backgroundPosition: '50% -40.2px',
        }}
        data-stellar-background-ratio="0.5"
      >
        <div className="container">
          <div className="row d-md-flex align-items-center justify-content-center">
            <div className="col-lg-10">
              <div className="row d-md-flex align-items-center">
                {[
                  { number: '100', label: 'Tasty Dishes' },
                  { number: '4000', label: 'Dishes Served' },
                  { number: '10', label: 'Restaurants' },
                  { number: '10000', label: 'Happy Customers' },
                ].map((item, index) => (
                  <div
                    className="col-md d-flex justify-content-center counter-wrap ftco-animate"
                    key={index}
                  >
                    <div className="block-18">
                      <div className="text">
                        <strong className="number" data-number={item.number}>
                          {item.number}
                        </strong>
                        <span>{item.label}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutHighlights;
