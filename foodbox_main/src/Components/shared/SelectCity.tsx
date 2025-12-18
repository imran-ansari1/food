import React, { useEffect, useState } from "react";

interface SelectCityProps {
  onCitySelect: (city: string) => void;
}

interface City {
  city_id: string;
  cityname: string;
  statename?: string;
  country?: string;
  pincode?: string;
  isactive?: number;
}

const SelectCity: React.FC<SelectCityProps> = ({ onCitySelect }) => {
  const [search, setSearch] = useState("");
  const [hasSelected, setHasSelected] = useState(false);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);

  
  useEffect(() => {
    const savedCity = localStorage.getItem("selectedCity");
    if (savedCity) {
      setHasSelected(true);
      onCitySelect(savedCity);
    }
  }, [onCitySelect]);

  
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await fetch("http://localhost:4000/cities/showallcities"); 
        if (!res.ok) throw new Error(`Failed to fetch cities: ${res.status}`);
        const data = await res.json();
        const items = Array.isArray(data) ? (data as City[]) : [];
        const valid = items.filter((c) => c && typeof c.cityname === "string" && c.cityname.trim().length > 0);
        setCities(valid);
      } catch (err) {
        console.error("Error fetching cities:", err);
        setCities([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCities();
  }, []);

  const handleCitySelect = (city: City) => {
    localStorage.setItem("selectedCity", city.cityname);
    setHasSelected(true);
    onCitySelect(city.cityname);
  };

  const safeSearch = (search || "").trim().toLowerCase();
  const filteredCities = cities.filter((c) =>
    (c.cityname || "").toLowerCase().includes(safeSearch)
  );

  if (hasSelected) return null;

  return (
    <div className="p-6 text-center w-full max-w-xl">
      <h2 className="text-2xl font-bold mb-2 text-gray-800">Choose Your City</h2>
      <p className="text-gray-500 text-sm mb-4">
        Discover amazing food from handpicked restaurants in your area.
      </p>

      {/* Search Bar */}
      <div className="relative w-full mb-4">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-orange-500 pointer-events-none">
          <svg
            className="h-7 w-7"
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M10 2C6.686 2 4 4.686 4 8c0 4.25 6 10 6 10s6-5.75 6-10c0-3.314-2.686-6-6-6zm0 8a2 2 0 100-4 2 2 0 000 4z" />
            <circle cx="10" cy="8" r="3" fill="white" />
          </svg>
        </span>

        <input
          type="text"
          placeholder="Search for a city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          aria-label="Search cities"
        />
      </div>

      {/* City Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
        {loading ? (
          <p className="text-gray-400 col-span-full">Loading cities...</p>
        ) : filteredCities.length > 0 ? (
          filteredCities.map((city) => (
            <button
              key={city.city_id}
              onClick={() => handleCitySelect(city)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-left text-gray-800 font-medium hover:shadow transition flex justify-between items-center"
            >
              <span>{city.cityname}</span>
              <span className="text-lg text-orange-500">&gt;</span>
            </button>
          ))
        ) : (
          <p className="text-gray-400 col-span-full">No cities found.</p>
        )}
      </div>
    </div>
  );
};

export default SelectCity;
