import React from "react";
import Slider from "react-slick";
import bg1 from "../../assets/bg_1.jpg";
import bg2 from "../../assets/bg_2.jpg";
import bg3 from "../../assets/bg_3.jpg";

const slides = [
  {
    bg: bg1,
    subheading: "TASTE.IT RESTAURANT",
    heading: "Fresh & Delicious",
    tag: "FOOD",
  },
  {
    bg: bg2,
    subheading: "THE ORGANIC CHOICE",
    heading: "Healthy Ingredients",
    tag: "NATURAL",
  },
  {
    bg: bg3,
    subheading: "OUR SPECIALITY",
    heading: "Tasty & Healthy",
    tag: "RECIPES",
  },
];

const HeroSection: React.FC = () => {
  const settings = {
    dots: true,

    arrows: false,
    infinite: true,
    autoplay: true,
    speed: 1000,
    autoplaySpeed: 4000,
    slidesToShow: 1,
    slidesToScroll: 1,
    fade: true,

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    appendDots: (dots: any) => (
      <div className="">
        <ul className="flex mt-0 justify-center space-x-2 p-20">{dots} </ul>
      </div>
    ),
    customPaging: () => (
      <div className="w-2.5 h-2.5 rounded-full border border-white bg-white opacity-60 hover:opacity-100 transition-all duration-300"></div>
    ),
  };

  return (
    <section className="relative w-full min-h-[60vh] overflow-hidden">
      <Slider {...settings}>
        {slides.map((slide, idx) => (
          <div key={idx} className="relative w-full min-h-[60vh]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.bg})` }}
            ></div>

            <div className="absolute inset-0 bg-black/60 z-10"></div>

            <div className="relative z-20 flex flex-col items-center justify-center text-white text-center min-h-[60vh] px-4">
              <div className="text-sm font-semibold uppercase tracking-widest border border-white/50 rounded px-4 py-1 bg-white/10 mb-3">
                {slide.subheading}
              </div>

              <h1 className="text-4xl md:text-6xl font-Great_Vibes leading-tight text-white">
                {slide.heading}
              </h1>

              <div className="flex items-center mt-4">
                <span className="h-px w-10 bg-red-600 mr-4"></span>
                <span className="text-red-600 text-base font-bold tracking-[4px]">
                  {slide.tag}
                </span>
                <span className="h-px w-10 bg-red-600 ml-4"></span>
              </div>
            </div>
          </div>
        ))}
      </Slider>

      <style>{`
        .slick-dots li.slick-active div {
          background-color: #dc2626 !important;
          transform: scale(1.3);
        }
      `}</style>
    </section>
  );
};

export default HeroSection;
