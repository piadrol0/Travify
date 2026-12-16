import { useState } from "react";
import { IoMail } from "react-icons/io5";
import "./Footer.css";
import img4 from "./m1.jpg";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaTwitter,
} from "react-icons/fa6";
const Footer = () => {
  const [submitted, setSubmitted] = useState(false);

  // There is no mailing list backend yet, so nothing is sent or stored.
  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <div className="about">
        <h4>Reach Out Anytime</h4>
        <h4>For Trips Or Info</h4>
        <p className="col-5">
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Consequuntur
          sint consectetur quaerat modi, aut inventore
        </p>
        <form onSubmit={handleSubmit}>
          <IoMail />
          <input
            type="email"
            name="email"
            placeholder="Enter Your Email"
            aria-label="Email address"
            autoComplete="email"
            required
          />
          <button type="submit">Submit</button>
        </form>
        <div className="about-status" role="status">
          {submitted && "Thanks! Email sign-up isn't live yet, but it's coming soon."}
        </div>
      </div>
      <div className="footer">
        <div className="lefttt">
          <div className="part1">Copyright 2025</div>
          <div className="part2">
            <img src={img4} alt="" />
          </div>
          <div className="part3">
            <ul id="ul">
              <li>
                <FaFacebook />
              </li>
              <li>
                <FaTwitter />
              </li>
              <li>
                <FaInstagram />
              </li>
              <li>
                <FaLinkedin />
              </li>
            </ul>
          </div>
        </div>
        <div className="righttt">
          <div className="p1">
            <h1>
              At Vestibulum Pharetra Leo Nullam Quis Nibh{" "}
              <span>Pellentesque Vestibulum In Massa, Eu Sed Nunc Massa</span>
            </h1>
          </div>
          <div className="p2">
            <ul id="p2">
              <li>armanem84@gmail.com</li>
              <li>(+98) 933 12 19 688</li>
              <li>Tehran , Iran</li>
            </ul>
          </div>  
          <div className="p3">
            <ul id="footerul">
              <li>General</li>
              <li>Home</li>
              <li>About Us</li>
              <li>How It Works</li>
            </ul>
            <ul id="footerul">
              <li>About</li>
              <li>Blog</li>
              <li>Shop</li>
              <li>Culture</li>
            </ul>
            <ul id="footerul">
              <li>Resource</li>
              <li>Free Content</li>
              <li>Glossary</li>
              <li>Tutorials</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default Footer;
