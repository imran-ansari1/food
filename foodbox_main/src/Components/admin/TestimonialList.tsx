import React, { useEffect, useState } from 'react';
// import api from '../../Api';
import axios from 'axios';
import { testimonialItem } from '../../utils/index';
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from 'react-toastify';

interface TestimonialListProps {
  onAddClick: () => void;
  onEditClick: (item: testimonialItem) => void;
}

const TestimonialList: React.FC<TestimonialListProps> = ({ onAddClick, onEditClick }) => {
  const [testimonials, setTestimonials] = useState<testimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchItem, setSearchItem] = useState("");
  const [showPopup, setShowPopup] = useState<number | null>(null);
  const token = localStorage.getItem('token');
  const baseURL = import.meta.env.VITE_API_BASE_URL;

  const axiosInstance = axios.create({
    baseURL,
    headers: {
      ...(token ? { 'x-access-token': token } : {})
    }
  });

  const fetchTestimonials = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get('testimonials/showtestimonials');
      setTestimonials(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch testimonials. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const handleDelete = async (testimonial_Id?: number) => {
    if (!testimonial_Id || (showPopup === null)) return;
    try {
      await axiosInstance.put(`testimonials/delete/${testimonial_Id}`);
      setTestimonials(prev =>
        prev.filter(t => t.testimonial_Id !== testimonial_Id)
      );
      setShowPopup(null);
      toast.success('Testimonial deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete testimonial');
    }
  };
const filteredTestimonials = testimonials.filter(item =>
  item.author_name.toLowerCase().includes(searchItem.toLowerCase()) ||
  item.author_designation.toLowerCase().includes(searchItem.toLowerCase())
);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Testimonial List</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Add Testimonial
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}
<div className="mb-4">
  <input
    type="text"
    placeholder="Search testimonials..."
    value={searchItem}
    onChange={(e) => setSearchItem(e.target.value)}
    className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  />
</div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Designation</th>
              <th className="px-4 py-3 w-[40%]">Testimonial</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full" />{' '}
                  Loading testimonials...
                </td>
              </tr>
            ) : filteredTestimonials.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400">
                  No testimonials found.
                </td>
              </tr>
            ) : (
              filteredTestimonials.map((item) => (

                <tr key={item.testimonial_Id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium flex items-center gap-3">
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${item.author_image}`}
                      alt={item.author_name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <span>{item.author_name}</span>
                  </td>
                  <td className="px-4 py-3">{item.author_designation}</td>
                  <td className="px-4 py-3 text-gray-700">{item.testimonial_text}</td>
                  <td className="px-4 py-3">{item.rating} ⭐</td>
                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => onEditClick(item)}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowPopup(item.testimonial_Id)}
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
        message="Are you sure you want to delete this testimonial?"
      />
    </div>
  );
};

export default TestimonialList;
