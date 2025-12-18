import { venueItemDetails } from '../../utils';

interface VenueCardProps {
  items: venueItemDetails[];
  onEditClick: (item: venueItemDetails) => void;
}

const VenueCard: React.FC<VenueCardProps> = ({ items, onEditClick }) => {
  if (!items.length) return <p className="text-gray-600">No venues available.</p>;

  return (
    <div className="flex flex-col gap-6">
      {items.map((item, index) => (
        <div
          key={index}
          className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white border border-gray-200 shadow rounded-2xl p-6"
        >
          <div className="flex items-start gap-4 w-full">
            <i className="flaticon-location text-[#e52b34] text-2xl mt-1"></i>

            <div className="space-y-1 text-gray-800">
              <p>
                <span className="font-semibold">Name:</span> {item.venue_name}
              </p>
              <p>
                <span className="font-semibold">Description:</span> {item.venue_description}
              </p>
              <p>
                <span className="font-semibold">Address:</span> {item.full_address}
              </p>
              <p>
                <span className="font-semibold">City:</span> {item.cityname}
              </p>
              <p>
                <span className="font-semibold">State:</span> {item.statename}
              </p>
              <p>
                <span className="font-semibold">Pincode:</span> {item.pincode}
              </p>
            </div>
          </div>

          <button
            className="flex items-center gap-2 mt-2 md:mt-0 bg-[#e52b34] text-white py-2 px-4 rounded-xl hover:bg-red-700 transition"
            onClick={() => onEditClick(item)}
          >
            <i className="flaticon-edit text-white"></i> Edit
          </button>
        </div>
      ))}
    </div>
  );
};

export default VenueCard;
