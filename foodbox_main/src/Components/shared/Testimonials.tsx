import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import bg5 from '../../assets/bg_5.jpg';
import { testimonialItem } from '../../utils';

const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = useState<testimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef<Slider>(null);

  const baseURL = import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '');

  useEffect(() => {
    const fetchTestimonials = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get<testimonialItem[]>(
          `${baseURL}/testimonials/showtestimonials`
        );
        console.log("Fetched testimonials:", res.data);
        if (res.data.length === 1) {
          setTestimonials(Array(3).fill(res.data[0]));
        } else {
          setTestimonials(res.data);
        }
      } catch (err: any) {
        setError('Failed to load testimonials.');
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, [baseURL]);

  const sliderSettings = {
    dots: true,
    arrows: true,
    infinite: true,
    autoplay: true,
    speed: 1000,
    autoplaySpeed: 4000,
    slidesToShow: 1,
    slidesToScroll: 1,
    fade: true,
    afterChange: (index: number) => setCurrentSlide(index),
  };

  if (loading) {
    return (
      <div className="text-center py-10 text-gray-500">
        Loading testimonials...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <section
      className="ftco-section testimony-section relative"
      style={{ backgroundImage: `url(${bg5})` }}
    >
      <div className="overlay" />
      <div className="container">
        <div className="row justify-content-center mb-3 pb-2">
          <div className="col-md-7 text-center heading-section heading-section-white ftco-animate">
            <span className="subheading">Testimony</span>
            <h2 className="mb-4">Happy Customer</h2>
          </div>
        </div>
        <div className="row ftco-animate justify-content-center">
          <div className="col-md-7 relative">
            <Slider
              ref={sliderRef}
              {...sliderSettings}
              className="carousel-testimony owl-carousel ftco-owl owl-loaded owl-drag"
            >
              {testimonials.map((item) => (
                <div key={item.testimonial_Id} className="item">
                  <div className="testimony-wrap text-center">
                    <div className="text p-3">
                      <p className="mb-4 text-red-600">{item.testimonial_text}</p>
                      <div
                        className="user-img mb-4 mx-auto"
                        style={{
                          backgroundImage: `url(${baseURL}/${item.author_image})`,
                          width: '100px',
                          height: '100px',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          borderRadius: '50%',
                          position: 'relative',
                        }}
                      >
                        <span className="quote d-flex align-items-center justify-content-center">
                          <i className="fa fa-quote-left" />
                        </span>
                      </div>
                      <p className="name">{item.author_name}</p>
                      <span className="position">{item.author_designation}</span>
                    </div>
                  </div>
                </div>
              ))}
              <style>{`
                .slick-dots li.slick-active div {
                  background-color: #dc2626 !important;
                  transform: scale(1.3);
                }
              `}</style>
            </Slider>
            <div className="owl-dots flex justify-center mt-4">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  className={`owl-dot mx-1 ${currentSlide === idx ? 'active' : ''}`}
                  onClick={() => sliderRef.current?.slickGoTo(idx)}
                >
                  <span className="block w-2 h-2 rounded-full bg-gray-300" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
