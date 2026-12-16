import { IoStarHalfSharp, IoStarOutline, IoStarSharp } from "react-icons/io5";

/** Five-star rating with half-star support. */
export default function Stars({ rating = 5, className }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) stars.push(<IoStarSharp key={i} aria-hidden="true" />);
    else if (rating >= i - 0.5) stars.push(<IoStarHalfSharp key={i} aria-hidden="true" />);
    else stars.push(<IoStarOutline key={i} aria-hidden="true" />);
  }
  return (
    <span className={className} role="img" aria-label={`Rated ${rating} out of 5`}>
      {stars}
    </span>
  );
}
