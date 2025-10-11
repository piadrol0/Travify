import "./Reason.Module.css";
import { BsCalendarDate } from "react-icons/bs";

export default function Reason({ image = './m.jpg', Date, caption }) {
  return (
    <>
      <div className="op1">
        <img src={image} alt="" />
        <div className="between"> 
          <div className="traveling">Traveling</div>
          <div className="date">
            <BsCalendarDate />
            {Date}
          </div>
        </div>
        <div className="caption">{caption}</div>
      </div>
    </>
  );
}
