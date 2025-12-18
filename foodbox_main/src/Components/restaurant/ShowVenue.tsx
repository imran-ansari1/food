import React,{useState} from 'react';
import { venueItemDetails, venueUsersItemDetails } from '../../utils';
import axios from 'axios';
import { toast } from 'react-toastify';
import ConfirmationModal from '../modals/ConfirmationModal';

interface VenueProps {
  items: venueItemDetails[];
  onEditClick: (item: venueUsersItemDetails) => void;
  setViewMode: (mode: 'list' | 'add' | 'edit') => void;
}

const ShowVenue: React.FC<VenueProps> = ({ items, onEditClick, setViewMode }) => {
  const userType = localStorage.getItem('userType');
  const userid = localStorage.getItem('userid');
  const [showPopup, setShowPopup] = useState<number | null>(null);

  

  const handleDelete = async () => {
    if (showPopup === null) return;


    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}venue-users/delete-users-venues-by-uvid/${showPopup}`);
      toast.success('Venue deleted successfully');
      window.location.reload();
    } catch (err) {
      toast.error('Failed to delete venue');
      console.error(err);
    }finally {
    setShowPopup(null); 
  }
  };

  const handleMarkDefault = async (venue_users_id: number) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}venue-users/mark-default/${venue_users_id}/${userid}`);
      toast.success('Marked as default address');
      window.location.reload();
    } catch (err) {
      toast.error('Failed to mark as default');
      console.error(err);
    }
  };

  if (!items || items.length === 0) {
    setViewMode('add');
    return (
      <p className="text-center text-gray-600">
        No venues available.{' '}
        <button
          className="text-[#e52b34] underline"
          onClick={() => setViewMode('add')}
        >
          Add Address
        </button>
      </p>
    );
  }

  return (
    <div className="w-full space-y-6">
      {userType === 'user' && (
        <div className="flex justify-end">
          <button
            className="flex items-center gap-2 bg-[#e52b34] hover:bg-[#c9222b] text-white px-5 py-2.5 rounded-2xl shadow transition duration-200 text-sm font-semibold"
            onClick={() => setViewMode('add')}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Address
          </button>
        </div>
      )}

      {items.map((item: any, index: number) => (
        <div
          key={index}
          className="relative bg-white rounded-xl shadow-sm border border-gray-200 p-5"
        >
         {item.is_default !== 1 && (
            <div
              className="absolute top-3 right-3 inline-flex items-center gap-2"
              title="Mark as Default"
            >
              <input
                type="checkbox"
                className="w-4 h-4 accent-[#010101] cursor-pointer"
                onChange={() => handleMarkDefault(item.venue_users_id)}
              />
              <button
                type="button"
                onClick={() => handleMarkDefault(item.venue_users_id)}
                className="px-2 py-1 border border-[#e52b34] rounded-md text-sm font-medium text-[#e52b34] select-none flex items-center h-5"
              >
                Mark as default
              </button>
            </div>
          )}

          {item.is_default === 1 && (
            <div
              className="absolute top-3 right-3 inline-flex items-center gap-2 select-none cursor-default opacity-80"
              title="Default Address"
            >
              <input
                type="checkbox"
                className="w-4 h-4 accent-[#010101] cursor-not-allowed"
                checked
                disabled
              />
              <span className="px-2 py-1 bg-[#e52b34] text-white rounded-md text-sm font-medium select-none flex items-center h-5">
                Default Address
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-start gap-4 w-full text-sm text-gray-800">
              <i className="flaticon-location text-xl text-[#e52b34] mt-1"></i>
              <div className="space-y-1">
                <p><span className="font-semibold">Name:</span> {item.venue_name}</p>
                <p><span className="font-semibold">Description:</span> {item.venue_description}</p>
                <p><span className="font-semibold">Address:</span> {item.full_address}</p>
                <p><span className="font-semibold">City:</span> {item.cityname}, {item.statename} - {item.pincode}</p>
              </div>
            </div>

            <div className="flex gap-2 sm:ml-auto mt-2 sm:mt-0">
              <button
                className="bg-[#e52b34] text-white px-4 py-1.5 rounded-lg text-sm hover:bg-red-700"
                onClick={() => onEditClick(item)}
              >
                Edit
              </button>
              <button
                className="bg-gray-200 text-gray-800 px-4 py-1.5 rounded-lg text-sm hover:bg-gray-300"
                  onClick={() => setShowPopup(item.venue_users_id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
      {<ConfirmationModal
       isOpen={showPopup !== null}
  onClose={() => setShowPopup(null)}
  onConfirm={handleDelete}
  title="Delete Venue"
  message="Are you sure you want to delete this venue?"
      />}
    </div>
  );
};

export default ShowVenue;
