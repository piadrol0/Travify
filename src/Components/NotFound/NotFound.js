import "./NotFound.css";
import Icon from "@mui/material/Icon";
import Typography from "@mui/material/Typography";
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
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Praesentium, natus! Magni obcaecati quasi officiis in modi, dolores voluptas adipisci neque quis architecto quibusdam maxime ex aliquid consequatur. Dolores, ab eaque?</p>
        </div>
      </div>
      </div>
    </>
  );
};

export default NotFound;
