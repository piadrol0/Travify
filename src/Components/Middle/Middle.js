import { useEffect, useState } from "react";
import "./Middle.css";
import img2 from "./12.jpg";
import img3 from "./m.jpg";
import img4 from "./m1.jpg";
import img5 from "./m.jpg";
import user from "./user.jpg";
import user1 from "./Max-R_Headshot (1).jpg";
import user2 from "./christopher-campbell-rDEOVtE7vOs-unsplash.jpg";
import Quote from "../Quote/Quote";
import Footer from "../Footer/Footer";
import Reason from "../Reason/Reason";
import Option from "../Options/Options";
const twitts = [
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
    image: user1,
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
const allData = [
  {
    id: 1,
    image: img5,
    Date: "12Sep2025",
    caption: "5 Reasons Why Solo Travel Is The Best Gift You Can Give Yourself",
  },
  {
    id: 2,
    image: img4,
    Date: "20July2025",
    caption: "5 Reasons Why Solo Travel Is The Best Gift You Can Give Yourself",
  },
  {
    id: 3,
    image: img3,
    Date: "10Feb2025",
    caption: "5 Reasons Why Solo Travel Is The Best Gift You Can Give Yourself",
  },
];
const Middle = () => {
  return (
    <>
      <Option />
      <div className="tweet">
        <div className="h2">
          <p className="picks ">
            Where Comfort Meets Convenience - Our Top Stay Picks for You
          </p>
        </div>
        <div className="white">
          <div className="leftt">
            <img src={img2} alt="" />
          </div>
          <div className="rightt">
            <p id="first">-005 <img src={img2} className="image-mob" alt="" /> </p>
            <p id="sec">
              <span id="bold">Hotel Senggigi -</span>start enjoying clean beaches and get
              more beautiful views
            </p>
          </div>
        </div>
        <div className="white1"></div>
        <div className="white2"></div>
      </div>
      <div className="textt">
        <h1 id="footer">Although A Picture Is Worth A Thousand Words</h1>
      </div>
      <div className="three">
        {allData.map((Data) => {
          return (
          <Reason key={Data.id} {...Data} />
          )
        })}
      </div>
      <Quote/>
      <Footer />
    </>
  );
};

export default Middle;
