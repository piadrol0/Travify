import "./NotFound.css";
import { Link } from "react-router-dom";
import SentimentVeryDissatisfiedIcon from "@mui/icons-material/SentimentVeryDissatisfied";
const NotFound = () => {
  return (
    <>
      <div className="Body">
        <div className="page404">
        <div className="part1404">
            {<SentimentVeryDissatisfiedIcon style={{fontSize:"200px",color:"grey"}} />}
        </div>
        <div className="part2404">
            <h1>404 Not Found</h1>
        </div>
        <div className="part3404">
            <p>The page you're looking for doesn't exist or may have moved.</p>
            <Link to="/" className="btn btn-outline-light">Back to home</Link>
        </div>
      </div>
      </div>
    </>
  );
};

export default NotFound;
