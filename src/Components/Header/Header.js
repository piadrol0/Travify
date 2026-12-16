import { Button } from "react-bootstrap";
import image from "./image.jpg";
import image1 from "./logo.svg";
import { FaAlignJustify, FaUser } from "react-icons/fa";
import { PiBellSimpleFill } from "react-icons/pi";
import { IoMail } from "react-icons/io5";
import { FaSearch } from "react-icons/fa";
import Login from "../Login/Login";
import "./Header.css";
import { use } from "react";
import { useNavigate } from "react-router-dom";
import Notifications from "../Notifications/Notifications";
import { Link } from "react-router-dom";
const options = [
  "None",
  "Atria",
  "Callisto",
  "Dione",
  "Ganymede",
  "Hangouts Call",
  "Luna",
  "Oberon",
  "Phobos",
  "Pyxis",
  "Sedna",
  "Titania",
  "Triton",
  "Umbriel",
];
const Headers = () => {
  return (
    <>
      <div className="mainn">
        <div className="background-blur">
          <img src={image} alt="" />
        </div>
        <div className="content">
          <div className="row1">
            <img src={image1} alt="Travify" />
            <div className="input">
              <div className="logosearch">{<FaSearch />}</div>
              <input
                type="search"
                name=""
                id=""
                className="search "
                placeholder="London , United Kingdom"
              />
            </div>

            <div className="logo">
              <IoMail />
              <div className="notif">
                <PiBellSimpleFill />
                <span id="span"><Notifications /></span>
              </div>
              <FaAlignJustify/>
            </div>
          </div>
          <div className="row2">
            <div className="note">
              <h1 id="travify">Explore The World With Travify</h1>
              <Link  to='../Login'  >
              <Button variant="outline-info" className="text-white" id="Link">See More</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Headers;
