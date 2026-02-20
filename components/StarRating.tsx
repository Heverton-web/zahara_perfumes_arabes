import React, { useState } from 'react';

interface StarRatingProps {
  rating: number;
  count?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

const StarRating: React.FC<StarRatingProps> = ({ 
  rating, 
  count, 
  interactive = false, 
  onRate,
  size = 'md'
}) => {
  const [hover, setHover] = useState(0);

  const starSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-2xl' : 'text-sm';
  const displayRating = interactive && hover > 0 ? hover : rating;

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            className={`${starSize} transition-colors ${
              star <= displayRating ? 'text-yellow-400' : 'text-gray-300'
            } ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
            onMouseEnter={() => interactive && setHover(star)}
            onMouseLeave={() => interactive && setHover(0)}
            onClick={(e) => {
              e.stopPropagation();
              interactive && onRate && onRate(star);
            }}
          >
            ★
          </button>
        ))}
      </div>
      {count !== undefined && (
        <span className="text-gray-400 text-xs ml-1">({count})</span>
      )}
    </div>
  );
};

export default StarRating;
