import axios from "axios";
import { useField, useFormikContext } from "formik";
import { useEffect, useRef, useState } from "react";

interface VenueItem {
  venue_id: string;
  venue_name: string;
  cityname: string;
}

interface Props {
  name: string;
  label?: string;
  initialValue?: string;
}

const VenueSearchDropdown: React.FC<Props> = ({ name, label, initialValue = "" }) => {
  const [field, meta] = useField(name);
  const { setFieldValue, values } = useFormikContext<any>();

  const [venues, setVenues] = useState<VenueItem[]>([]);
  const [filteredVenues, setFilteredVenues] = useState<VenueItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVenue, setSelectedVenue] = useState<VenueItem | null>(null);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchVenues = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}venue/venueswithcity`);
        const data = response.data;

        setVenues(data);
        setFilteredVenues(data);

        const currentVenueId = values[name];
        if (currentVenueId) {
          const matched = data.find((v: any) => v.venue_id === currentVenueId);
          if (matched) {
            setSearchTerm(`${matched.venue_name}, ${matched.cityname}`);
            setSelectedVenue(matched);
          }
        } else if (initialValue) {
          setSearchTerm(initialValue);
        }
      } catch (error) {
        console.error("Error fetching venues:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVenues();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredVenues(venues);
    } else {
      const filtered = venues.filter((venue) =>
        `${venue.venue_name} ${venue.cityname}`.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredVenues(filtered);
    }
  }, [searchTerm, venues]);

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

    if (selectedVenue && e.target.value !== `${selectedVenue.venue_name}, ${selectedVenue.cityname}`) {
      setSelectedVenue(null);
      setFieldValue(name, "");
    }
  };

  const handleSelectVenue = (venue: VenueItem) => {
    setSelectedVenue(venue);
    setSearchTerm(`${venue.venue_name}, ${venue.cityname}`);
    setIsOpen(false);
    setFieldValue(name, venue.venue_id);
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
        placeholder="Search for a venue..."
        value={searchTerm}
        onChange={handleInputChange}
        onClick={() => setIsOpen(true)}
        autoComplete="off"
      />
      {isOpen && (
        <div className="absolute z-50 w-full bg-white border mt-1 max-h-60 overflow-y-auto shadow-lg rounded">
          {isLoading ? (
            <div className="text-center py-2">Loading venues...</div>
          ) : filteredVenues.length > 0 ? (
            filteredVenues.map((venue) => (
              <button
                key={venue.venue_id}
                type="button"
                className="dropdown-item px-4 py-2 text-left w-full hover:bg-gray-100"
                onClick={() => handleSelectVenue(venue)}
              >
                {venue.venue_name}, {venue.cityname}
              </button>
            ))
          ) : (
            <div className="text-center py-2">No venues found</div>
          )}
        </div>
      )}
      {meta.touched && meta.error && (
        <div className="invalid-feedback d-block">{meta.error}</div>
      )}
    </div>
  );
};

export default VenueSearchDropdown;
