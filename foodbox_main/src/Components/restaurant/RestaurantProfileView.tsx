import React from 'react';
import TypeIndicator from '../shared/TypeIndicator';

interface RestaurantProfileProps {
  profile: {
    restaurant_name: string;
    restaurant_type: string;
    Opening_days: string;
    opening_time: string;
    closing_time: string;
    contact_number: string;
    email: string;
    cuisine_type: string;
    website?: string;
    description?: string;
    logo?: string;
  };
}

const RestaurantProfileView: React.FC<RestaurantProfileProps> = ({ profile }) => {
  const {
    restaurant_name,
    restaurant_type,
    Opening_days,
    opening_time,
    closing_time,
    contact_number,
    email,
    cuisine_type,
    website,
    description,
    logo,
  } = profile;

  const logoSrc = logo
    ? `${import.meta.env.VITE_API_BASE_URL}${logo}`
    : '/uploads/restaurants/defaultlogo.png';

  return (
    <div className=" p-6 md:p-10 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row gap-10 items-start">
        {/* Logo Section */}
        <div className="w-full md:w-60 h-60 rounded-xl overflow-hidden shadow-lg border-2 border-gray-200 ring-2 ring-[#e52b34] transition-transform hover:scale-105 duration-300">
          <img
            src={logoSrc}
            alt={`${restaurant_name} Logo`}
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/uploads/restaurants/defaultlogo.png';
            }}
          />
        </div>

        {/* Details Section */}
        <div className="flex-1 w-full">
          <h2 className="text-4xl font-bold text-[#e52b34] mb-6 capitalize leading-tight">{restaurant_name}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6 text-base text-gray-700">
            <InfoBlock label="Type" value={<TypeIndicator type={restaurant_type} />} />
            <InfoBlock label="Cuisine" value={cuisine_type} />
            <InfoBlock label="Opening Days" value={Opening_days} />
            <InfoBlock label="Opening Time" value={opening_time} />
            <InfoBlock label="Closing Time" value={closing_time} />
            <InfoBlock label="Contact Number" value={contact_number} />
            <InfoBlock label="Email" value={email} />
            {website && (
              <div>
                <p className="text-gray-500 font-medium">Website</p>
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline break-all"
                >
                  {website}
                </a>
              </div>
            )}
          </div>

          {description && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">About</h3>
              <p className="text-gray-700 whitespace-pre-line leading-relaxed text-sm">{description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Reusable InfoBlock component
const InfoBlock = ({ label, value }: { label: string; value: React.ReactNode; }) => (
  <div>
    <p className="text-gray-500 font-semibold mb-1">{label}</p>
    <p className="text-gray-900 font-medium">{value}</p>
  </div>
);

export default RestaurantProfileView;
