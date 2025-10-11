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
  return (
    <>
      <div className="about">
        <h4>Reach Out Anytime</h4>
        <h4>For Trips Or Info</h4>
        <p className="col-5">
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Consequuntur
          sint consectetur quaerat modi, aut inventore
        </p>
        <form>
          <IoMail />
          <input type="text" name="" placeholder="Enter Your Email" id="" />
          <button>Submit</button>
        </form>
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
              <li>How Its Work</li>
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
