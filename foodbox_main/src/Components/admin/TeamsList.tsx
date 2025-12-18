import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { teamItem } from '../../utils/index';
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from 'react-toastify';

interface TeamsListProps {
  onAddClick: () => void;
  onEditClick: (item: teamItem) => void;
}

const TeamsList: React.FC<TeamsListProps> = ({ onAddClick, onEditClick }) => {
  const [teams, setTeams] = useState<teamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPopup, setShowPopup] = useState<number | null>(null);


  const token = localStorage.getItem('token');
  const baseURL = import.meta.env.VITE_API_BASE_URL;

  const axiosInstance = axios.create({
    baseURL,
    headers: {
      ...(token ? { 'x-access-token': token } : {}),
    },
  });

  const fetchTeams = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get('/ourteam/allourteam');
      setTeams(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch team members. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleDelete = async (id?: number) => {
    if (!id || (showPopup === null)) return;    try {
      await axiosInstance.put(`/ourteam/removeteammate/${id}`);
      setTeams(prev => prev.filter(t => t.id !== id));
      setShowPopup(null);
      toast.success('Team deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete team');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Team Members</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Add Team Member
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Photo & Name</th>
              <th className="px-4 py-3">Designation</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Sequence</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full" />{' '}
                  Loading team members...
                </td>
              </tr>
            ) : teams.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400">
                  No team members found.
                </td>
              </tr>
            ) : (
              teams.map(item => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-green-600 flex items-center gap-3">
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${item.image}`}
                      alt={item.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <span>{item.name}</span>
                  </td>
                  <td className="px-4 py-3">{item.designation}</td>
                  <td className="px-4 py-3">{item.department}</td>
                  <td className="px-4 py-3">{item.sequence}</td>
                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => onEditClick(item)}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowPopup(item.id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Remove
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
        onConfirm={() => showPopup !== null && handleDelete(showPopup)}
        title="Confirm Remove"
        message="Are you sure you want to Remove this team?"
      />
    </div>
  );
};

export default TeamsList;