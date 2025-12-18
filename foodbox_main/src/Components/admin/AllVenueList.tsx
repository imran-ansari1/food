import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { venueCityItem } from '../../utils/index';
import ToggleSwitch from '../../Components/admin/ToggleSwitch';
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from 'react-toastify';

interface AllVenueListProps {
  onAddClick: () => void;
  onEditClick: (item: venueCityItem) => void;
}

const AllVenueList: React.FC<AllVenueListProps> = ({ onAddClick, onEditClick }) => {
  const [venues, setVenues] = useState<venueCityItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showPopup, setShowPopup] = useState<number | null>(null);

  const fetchVenues = async (search: string = ''): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      let res;
      if (search.trim().length >= 2) {
        res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}venue/search?q=${encodeURIComponent(search)}&active_only=false`);
      } else {
        res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}venue/venueswithcity`);
      }

      // ✅ Defensive check for valid array
      if (Array.isArray(res.data) && res.data.length > 0) {
        setVenues(res.data);
        setError('');
      } else {
        setVenues([]);
        setError('Failed to fetch venues');
      }
    } catch (err) {
      setError('Failed to fetch venues');
      setVenues([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchVenues(searchTerm);
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const handleDelete = async (venue_id: string): Promise<void> => {
    if ((showPopup === null)) return;{
      try {
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}venue/deletevenue/${venue_id}`);
        setVenues((prevItems) => prevItems.filter(item => item.venue_id !== venue_id));
        setShowPopup(null);
        toast.success('Venue deleted successfully');
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete venue');
      }
    }
  };

const handleToggleStatus = async (venue_id: string, currentStatus: number): Promise<void> => {
  try {
    const updatedStatus = currentStatus == 1 ? 0 : 1; 
    await axios.put(`${import.meta.env.VITE_API_BASE_URL}venue/updatestatus/${venue_id}`, {
      isactive: updatedStatus,
    });

    // Update local state
    setVenues(prev =>
      prev.map(item =>
        item.venue_id === venue_id ? { ...item, isactive: updatedStatus } : item
      )
    );
  } catch (err) {
    alert('Failed to update venue status');
  }
};

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Venue List</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Add Venue
        </button>
      </div>

      {/* ✅ Show error above search bar */}
      {error && !loading && (
        <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4">
          {error}
        </div>
      )}

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search venues..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Venue ID</th>
              <th className="px-4 py-3">Venue Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{' '}
                  Loading...
                </td>
              </tr>
            ) : venues.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-400">
                  No venues found.
                </td>
              </tr>
            ) : (
              venues.map((item) => (
                <tr key={item.venue_id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{item.venue_id}</td>
                  <td className="px-4 py-3 text-green-600 font-semibold">{item.venue_name}</td>
                  <td className="px-4 py-3">{item.type || '-'}</td>
                  <td className="px-4 py-3">{item.full_address || '-'}</td>
                  <td className="px-4 py-3">{item.cityname || '-'}</td>

                  <td className="px-4 py-3">
                    <ToggleSwitch
                      checked={item.isactive === 1}
                      onChange={() => handleToggleStatus(item.venue_id, item.isactive)}
                      tooltipActive='Click to Inactive'
                      tooltipInactive='Click to Active'
                    />
                  </td>
                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => onEditClick(item)}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowPopup(item.venue_id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <ConfirmationModal
        isOpen={showPopup !== null}
        onClose={() => setShowPopup(null)}
        onConfirm={() => showPopup && handleDelete(showPopup)}        
        title="Confirm Delete"
        message="Are you sure you want to delete this venue?"
      />
    </div>
  );
};

export default AllVenueList;
