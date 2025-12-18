import axios from "axios";
import { useField, useFormikContext } from "formik";
import { useEffect, useRef, useState } from "react";
import { cityItem } from "../../utils";

interface Props {
  name: string;          
  label?: string;
  initialValue?: string;      
}

const CitySearchDropdown: React.FC<Props> = ({ name, label, initialValue = "" }) => {
  const [field, meta] = useField(name);
  const { setFieldValue, values } = useFormikContext<any>();

  const [cities, setCities] = useState<cityItem[]>([]);
  const [filteredCities, setFilteredCities] = useState<cityItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState<cityItem | null>(null);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchCities = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}cities/showallcities`);
        const allCities = response.data;
        setCities(allCities);
        setFilteredCities(allCities);

        const currentCityId = values[name];
        if (currentCityId) {
          const matched = allCities.find((c:any) => c.city_id === currentCityId);
          if (matched) {
            setSearchTerm(matched.cityname);
            setSelectedCity(matched);
          }
        } else if (initialValue) {
          setSearchTerm(initialValue);
        }
      } catch (error) {
        console.error("Error fetching cities:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCities();
  }, [name, values]);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredCities(cities);
    } else {
      const filtered = cities.filter((city) =>
        city.cityname.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCities(filtered);
    }
  }, [searchTerm, cities]);

  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setIsOpen(true);

    if (selectedCity && e.target.value !== selectedCity.cityname) {
      setSelectedCity(null);
      setFieldValue(name, "");
    }
  };

  const handleSelectCity = (city: cityItem) => {
    setSelectedCity(city);
    setSearchTerm(city.cityname);
    setIsOpen(false);
    setFieldValue(name, city.city_id); 
  };

  return (
    <div className="form-group mb-3 relative" ref={dropdownRef}>
      {label && (
        <label htmlFor={name} className="form-label text-capitalize">
          {label} <span className="text-danger">*</span>
        </label>
      )}
      <input
        type="text"
        className={`form-control ${meta.touched && meta.error ? "is-invalid" : ""}`}
        placeholder="Search for a city..."
        value={searchTerm}
        onChange={handleInputChange}
        onClick={() => setIsOpen(true)}
        autoComplete="off"
      />
      {isOpen && (
        <div className="absolute z-50 w-full bg-white border mt-1 max-h-60 overflow-y-auto shadow-lg rounded">
          {isLoading ? (
            <div className="text-center py-2">Loading cities...</div>
          ) : filteredCities.length > 0 ? (
            filteredCities.map((city) => (
              <button
                key={city.city_id}
                type="button"
                className="dropdown-item px-4 py-2 text-left w-full hover:bg-gray-100"
                onClick={() => handleSelectCity(city)}
              >
                {city.cityname}, {city.statename}
              </button>
            ))
          ) : (
            <div className="text-center py-2">No cities found</div>
          )}
        </div>
      )}
      {meta.touched && meta.error && (
        <div className="invalid-feedback d-block">{meta.error}</div>
      )}
    </div>
  );
};

export default CitySearchDropdown;
