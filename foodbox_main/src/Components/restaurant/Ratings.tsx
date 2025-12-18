import React, { useState, useEffect } from 'react';
import axios from 'axios';
import LoginModal from '../modals/LoginModal';

interface RatingsProps {
  restaurantId: string;
  userId: string;
}

const Ratings: React.FC<RatingsProps> = ({ restaurantId, userId }) => {
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [ratings, setRatings] = useState<[{ rating: number; count: number }]>([{ rating: 0, count: 0 }]);
  const [rating, setRating] = useState<number>(0);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [review, setReview] = useState('');
  const [allReviews, setAllReviews] = useState([]);
  const base_api_url = import.meta.env.VITE_API_BASE_URL

  const handleReviewSubmit = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.preventDefault();
    const userId = localStorage.getItem('userid');
    if (!userId) {
      setShowLoginModal(true);
      return;
    }
    axios
      .post(`${base_api_url}restaurant/${restaurantId}/review/${userId}`, {
        review
      })
      .catch(err => console.error('Error saving review:', err));
    setReview('');
  }
  useEffect(() => {
    axios
      .get(`${base_api_url}restaurant/${restaurantId}/ratings`)
      .then(res => {
        if (res.data?.average_rating) setAverageRating(res.data.average_rating);
        if (res.data?.ratings) setRatings(res.data.ratings);
      })
      .catch(err => console.error('Error fetching rating:', err));

    axios
      .get(`${base_api_url}restaurant/${restaurantId}/getratingbyuser/${userId}`)
      .then(res => {
        if (res.data?.rating) setRating(res.data.rating);
      }).catch(err => console.error('Error fetching rating:', err));

      axios
      .get(`${base_api_url}restaurant/${restaurantId}/reviews`)
      .then(res => {
        if (res.data?.reviews) setAllReviews(res.data.reviews);
      }).catch(err => console.error('Error fetching reviews:', err));

  }, [restaurantId, userId, rating, base_api_url]);

  const handleRating = (value: number) => {
    const userId = localStorage.getItem('userid');
    if (!userId) {
      setShowLoginModal(true);
      return;
    }
    setRating(value);
    axios
      .post(`${base_api_url}restaurant/${restaurantId}/rating/${userId}`, {
        rating: value
      })
      .catch(err => console.error('Error saving rating:', err));
  };

  const allRatings = Array.from({ length: 5 }, (_, i) => {
    const star = 5 - i; // reverse order (5 stars first)
    const found = ratings.find((r) => r.rating === star);
    return { rating: star, count: found ? found.count : 0 };
  });

  const totalRatings = allRatings.reduce((sum, r) => sum + r.count, 0);
  return (
    <>
      <LoginModal isOpen={showLoginModal} onClose={() => { setShowLoginModal(false) }} onLoginSuccess={() => { setShowLoginModal(false) }} />
      <div className="flex flex-col lg:flex-row bg-white p-6 rounded-lg shadow-md gap-8">
        {/* LEFT SIDE */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Heading */}
          <p className="text-3xl font-bold">Rate this Restaurant</p>

          {/* Average Rating + Total Ratings */}
          <div className="flex items-center gap-3">
            <p className="text-4xl font-bold">{averageRating}</p>
            <p className="text-gray-500 text-sm">{totalRatings} ratings and {allReviews.length} reviews</p>
          </div>

          {/* Breakdown Bars */}
          <div className="flex flex-col gap-2 w-full max-w-sm">
            {allRatings.map((r) => {
              const percentage = totalRatings ? (r.count / totalRatings) * 100 : 0;
              let barColor = "bg-gray-200";
              if (r.rating >= 4) barColor = "bg-green-500";
              else if (r.rating === 3) barColor = "bg-yellow-500";
              else barColor = "bg-red-400";

              return (
                <div key={r.rating} className="flex items-center gap-2">
                  <span className="w-4 text-sm">{r.rating}</span>
                  <span className="text-yellow-400 text-xs">★</span>
                  <div className="flex-1 h-2 bg-gray-200 rounded">
                    <div
                      className={`${barColor} h-2 rounded`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="w-10 text-center text-sm text-gray-600">{r.count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex flex-col items-center flex-1">
          {/* Stars */}
          <div className="flex justify-center gap-2 mb-4 flex-wrap">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`text-5xl lg:text-6xl cursor-pointer ${rating >= star ? "text-yellow-400" : "text-gray-400"
                  }`}
                onClick={() => handleRating(star)}
              >
                ★
              </span>
            ))}
          </div>

          {/* Review form */}
          <form className="w-full max-w-md">
            <textarea
              className="w-full border border-gray-300 rounded-md p-2 text-sm"
              placeholder="Write a review..."
              value={review}
              onChange={(e) => setReview(e.target.value)}
              rows={2}
            />
            <button
              type="submit"
              className="bg-blue-500 text-white rounded-md px-4 py-2 mt-2 text-sm"
              onClick={(e) => handleReviewSubmit(e)}
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>

    </>
  );
};

export default Ratings;
