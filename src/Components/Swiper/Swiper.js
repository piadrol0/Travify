import "./Swiper.css";
import { BsCalendar2Date } from "react-icons/bs";
import { LuAtom } from "react-icons/lu";
import { IoArrowDown, IoLocation } from "react-icons/io5";
import p1 from "./1.jpg";
import p2 from "./2.jpg";
import p3 from "./3.jpg";
import p5 from "./6.avif";
import { Swiper, SwiperSlide } from "swiper/react";
import { IoIosArrowDown } from "react-icons/io";
import p4 from "./5.jpg";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { FaArrowRightLong } from "react-icons/fa6";
import { Button } from "react-bootstrap";
const Swipers = () => {
  return (
    <>
      <ul id="travel">
        <li>
          <IoLocation /> City or address
        </li>
        <li>
          <BsCalendar2Date /> Add Dates
        </li>
        <li>
          <LuAtom /> Landscape Type 
        </li>
      </ul>
      <h2>Recommended Destination</h2>
      <Swiper
        slidesPerView={1}
        spaceBetween={7}
        breakpoints={{
          640: {
            slidesPerView: 2,
            spaceBetween: 20,
          },
          768: {
            slidesPerView: 2,
            spaceBetween: 20,
          },
          1024: {
            slidesPerView: 2.5,
            spaceBetween: 20,
          },
          1200: {
            slidesPerView: 3.25,
            spaceBetween: 20,
          },
        }}
        modules={[Pagination]}
        className="mySwi mySwiper"
      >
        <SwiperSlide>
          <div className="pic">
            <img src={p1} alt="" />
          </div>
          <h4>Sunset Cruise in White Haven Beach</h4>
          <div className="p">
            <p>
              Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quisquam
              odit aliquid nam iure tempora officiis non eum ratione, voluptate
              dolore.
            </p>
          </div>
          <hr />
          <div className="footerr">
            <Button variant="link">Booking Now</Button>
            <FaArrowRightLong />
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="pic">
            <img src={p2} alt="" />
          </div>
          <h4>Sunset Cruise in White Haven Beach</h4>
          <div className="p">
            <p>
              Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quisquam
              odit aliquid nam iure tempora officiis non eum ratione, voluptate
              dolore.
            </p>
          </div>
          <hr />
          <div className="footerr">
            <Button variant="link">Booking Now</Button>

            <FaArrowRightLong />
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="pic">
            <img src={p3} alt="" />
          </div>
          <h4>Sunset Cruise in White Haven Beach</h4>
          <div className="p">
            <p>
              Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quisquam
              odit aliquid nam iure tempora officiis non eum ratione, voluptate
              dolore.
            </p>
          </div>
          <hr />
          <div className="footerr">
            <Button variant="link">Booking Now</Button>

            <FaArrowRightLong />
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="pic">
            <img src={p4} alt="" />
          </div>
          <h4>Sunset Cruise in White Haven Beach</h4>
          <div className="p">
            <p>
              Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quisquam
              odit aliquid nam iure tempora officiis non eum ratione, voluptate
              dolore.
            </p>
          </div>
          <hr />
          <div className="footerr">
            <Button variant="link">Booking Now</Button>

            <FaArrowRightLong />
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="pic">
            <img src={p5} alt="" />
          </div>
          <h4>Sunset Cruise in White Haven Beach</h4>
          <div className="p">
            <p>
              Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quisquam
              odit aliquid nam iure tempora officiis non eum ratione, voluptate
              dolore.
            </p>
          </div>
          <hr />
          <div className="footerr">
            <Button variant="link">Booking Now</Button>

            <FaArrowRightLong />
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="pic">
            <img src={p2} alt="" />
          </div>
          <h4>Sunset Cruise in White Haven Beach</h4>
          <div className="p">
            <p>
              Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quisquam
              odit aliquid nam iure tempora officiis non eum ratione, voluptate
              dolore.
            </p>
          </div>
          <hr />
          <div className="footerr">
            <Button variant="link">Booking Now</Button>

            <FaArrowRightLong />
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="pic">
            <img src={p1} alt="" />
          </div>
          <h4>Sunset Cruise in White Haven Beach</h4>
          <div className="p">
            <p>
              Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quisquam
              odit aliquid nam iure tempora officiis non eum ratione, voluptate
              dolore.
            </p>
          </div>
          <hr />
          <div className="footerr">
            <Button variant="link">Booking Now</Button>
            <FaArrowRightLong />
          </div>
        </SwiperSlide>
      </Swiper>
    </>
  );
};

export default Swipers;
