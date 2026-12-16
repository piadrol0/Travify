import { AiFillSun } from "react-icons/ai";
import { FaCamera, FaStar, FaUser } from "react-icons/fa";
import img1 from "./Screenshot_20250709_160605_Google.jpg";
import "./Options.Module.css";
const Options = () => {
  return (
    <>
      <div className="contain">
        <div className="left">
          <h1>Elevate Your Adventures</h1>
          <p className="col-11">
            Lorem ipsum dolor sit amet consectetur, adipisicing elit. Pariatur
            in ipsa, quam, dignissimos eius eveniet sint ab eligendi incidunt
            eum ducimus voluptas magni reprehenderit dolores error repudiandae
            modi consequatur sunt!
          </p>
          <div className="emma">
            <div className="row1">
              <div className="col1">
                <div className="circle">
                  <AiFillSun />
                </div>
                <h1>Diving and Snorkeling</h1>
                <p className="col-12">
                  Lorem ipsum dolor sit amet consectetur adipisicing elit.
                  Perspiciatis eligendi minus sapiente ut quas ipsum
                </p>
              </div>
              <div className="col2">
                <div className="circle">
                  <FaUser />
                </div>
                <h1>Professional Tour Guide</h1>
                <p className="col-12">
                  Lorem ipsum dolor sit amet consectetur adipisicing elit.
                  Perspiciatis eligendi minus sapiente ut quas ipsum
                </p>
              </div>
            </div>
            <div className="row2">
              <div className="col3">
                <div className="circle">
                  <FaCamera />
                </div>
                <h1>Memorable</h1>
                <p className="col-12">
                  Lorem ipsum dolor sit amet consectetur adipisicing elit.
                  Perspiciatis eligendi minus sapiente ut quas ipsum
                </p>
              </div>
              <div className="col4">
                <div className="circle">
                  <FaStar />
                </div>
                <h1>Easy and Comfy</h1>
                <p className="col-12">
                  Lorem ipsum dolor sit amet consectetur adipisicing elit.
                  Perspiciatis eligendi minus sapiente ut quas ipsum
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="right">
          <img src={img1} alt="" />
        </div>
      </div>
    </>
  );
};

export default Options;
