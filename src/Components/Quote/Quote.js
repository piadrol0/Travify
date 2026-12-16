import { MdTsunami } from "react-icons/md";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "./Quote.Module.css";
import user1 from "./Max-R_Headshot (1).jpg"
import user2 from "./christopher-campbell-rDEOVtE7vOs-unsplash.jpg";
import {
  FaCamera,
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaMailBulk,
  FaMailchimp,
  FaQuoteLeft,
  FaStar,
  FaTwitter,
  FaUser,
} from "react-icons/fa";
import user from "./user.jpg";

import { BiSun } from "react-icons/bi";
import { IoStarHalfSharp, IoStarSharp } from "react-icons/io5";
const twitt = [
  {
    id: 1,
    note: "Traveling alone was something I used to fear, but it turned out to be the most empowering experience of my life ",
    Acc: "Jake Danielson, Guest",
    image: user,
    Score: 5.0,
  },
  {
    id: 2,
    note: "It is only in adventure that some people succeed in knowing themselves – in finding themselves",
    Acc: "Andre Gide",
    image: user2,
    Score: 5.0,
  },
  {
    id: 3,
    note: "It is only in adventure that some people succeed in knowing themselves in finding themselves ",
    Acc: "Gustave Flaubert",
    image: user2,
    Score: 4.5,
  },
];
const Quote = () => {
  return (
    <>
      <Swiper
        spaceBetween={30}
        centeredSlides={true}
        autoplay={{
          delay: 6000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        pagination={{
          clickable: true,
        }}
        modules={[Autoplay]}
        className="mySwiper1"
      >
        <SwiperSlide>
          <div className="quote">
            <div className="circles">
              <div className="c1">
                <FaQuoteLeft />
              </div>
              <div className="c2">
                <img src={user} alt="" />
              </div>
            </div>
            <h1>{twitt[0].note}</h1>
            <div className="stars">
              <div className="s1">
                <IoStarSharp />
                <IoStarSharp />
                <IoStarSharp />
                <IoStarSharp />
                <IoStarSharp />
                <p id="star">{twitt[0].Score}</p>
              </div>
              <div className="s2">
                <p id="star2">Jake Danielson, Guest</p>
              </div>
            </div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="quote">
            <div className="circles">
              <div className="c1">
                <FaQuoteLeft />
              </div>
              <div className="c2">
                <img src={user1} alt="" />
              </div>
            </div>
            <h1>{twitt[1].note}</h1>
            <div className="stars">
              <div className="s1">
                <IoStarSharp />
                <IoStarSharp />
                <IoStarSharp />
                <IoStarSharp />
                <IoStarSharp />
                <p id="star">{twitt[1].Score}</p>
              </div>
              <div className="s2">
                <p id="star2">{twitt[1].Acc}</p>
              </div>
            </div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="quote">
            <div className="circles">
              <div className="c1">
                <FaQuoteLeft />
              </div>
              <div className="c2">
                <img src={user2} alt="" />
              </div>
            </div>
            <h1>{twitt[2].note}</h1>
            <div className="stars">
              <div className="s1">
                <IoStarSharp />
                <IoStarSharp />
                <IoStarSharp />
                <IoStarSharp />
                <IoStarHalfSharp />
                <p id="star">{twitt[2].Score}</p>
              </div>
              <div className="s2">
                <p id="star2">{twitt[2].Acc}</p>
              </div>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>
    </>
  );
};

export default Quote;
