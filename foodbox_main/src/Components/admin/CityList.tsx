import React, { useEffect, useState } from 'react';
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import { cityItem } from '../../utils/index';
import ToggleSwitch from './ToggleSwitch';
interface CityListProps {
  onAddClick: () => void;
  onEditClick: (item: cityItem) => void;
}

const CityList: React.FC<CityListProps> = ({ onAddClick, onEditClick }) => {
  const [cities, setCities] = useState<cityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [cityToDelete, setCityToDelete] = useState<string | null>(null);
const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');
  const fetchcities = async (search = '') => {
    setError(""); // Clear previous errors
    setLoading(true);
    try {
      let res;
      if (search.trim().length > 0) {
        res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}cities/search?q=${encodeURIComponent(search)}`);
      } else {
        res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}cities/showallcities`);
      }
      setCities(res.data);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.message || "Failed to fetch cities");
      } else {
        setError("Failed to fetch cities");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchcities();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchcities(searchTerm);
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const handleDelete = async () => {
    if (!cityToDelete) return;
    setError(""); // Clear previous errors before delete
    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}cities/deletecity/${cityToDelete}`);
      setCities((prevItems) => prevItems.filter(item => item.city_id !== cityToDelete));
      toast.success('City deleted successfully');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.message || "Failed to delete city");
      } else {
        setError("Failed to delete city");
      }
    } finally {
      setShowDeleteModal(false);
      setCityToDelete(null);
    }
  };
   const handleDeactivate = async (cityId: string) => {
    try {
     
      await axios.patch(`${baseUrl}/cities/deactivatecity/${cityId}`);
      setCities((prev)=>prev.map((item)=>{
        if(item.city_id===cityId)item.isactive=2;
        return item
      }))
      
    } catch (err) {
      alert(err?.response?.data?.message||'Failed to deactivate city');
      // console.error('Error deactivating city:', err);
    }
  };

  const handleActivate = async (cityId: string) => {
    try {
    
      await axios.patch(`${baseUrl}/cities/activatecity/${cityId}`);
      setCities((prev)=>prev.map((item)=>{
        if(item.city_id===cityId)item.isactive=1;
        return item;
      }))
    } catch (err) {
      alert(err?.response?.data?.message||'Failed to activate city');
    // console.error('Error activating city:', err);
    }
  };
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">City List</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Add City
        </button>
      </div>
      {error && (
        <div className="mb-4 p-3 rounded bg-red-100 border border-red-300 text-red-700">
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
              <th className="px-4 py-3">City ID</th>
              <th className="px-4 py-3">City Name</th>
              <th className="px-4 py-3">State Name</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Post Code</th>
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
            ) : cities.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-400">
                  No cities found.
                </td>
              </tr>
            ) : (
              cities.map((item) => (
                <tr key={item.city_id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{item.city_id}</td>
                  <td className="px-4 py-3 text-green-600 font-semibold">{item.cityname}</td>
                  <td className="px-4 py-3">{item.statename || '-'}</td>
                  <td className="px-4 py-3">{item.country || '-'}</td>
                  <td className="px-4 py-3">{item.pincode || '-'}</td>
                   <td className="px-4 py-3"> 
                     <ToggleSwitch
                      checked={item.isactive===1}
                      disabled={loading}
                      onChange={() => {
                       if(item.isactive === 1) {
                        handleDeactivate(item.city_id);
                       } else {
                       handleActivate(item.city_id);
                       }
                      }}
                      tooltipActive="Click to inactive"
                      tooltipInactive="Click to active"
                    />
                    </td>
                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                      className="px-4 py-2 text-blue-600 hover:underline"
                      onClick={() => onEditClick(item)}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setCityToDelete(item.city_id);
                        setShowDeleteModal(true);
                      }}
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
    {/* Confirmation Modal for Delete */}
    <ConfirmationModal
      isOpen={showDeleteModal}
      onClose={() => {
        setShowDeleteModal(false);
        setCityToDelete(null);
      }}
      onConfirm={handleDelete}
      title="Confirm Delete"
      message="Are you sure you want to delete this city?"
    />
    <ToastContainer position="top-right" autoClose={2000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover />
  </div>
);
};

export default CityList;
