import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserItem } from '../../utils';
import ToggleSwitch from '../../Components/admin/ToggleSwitch';  // Import added
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from 'react-toastify';

interface UserListProps {
  onAddClick: () => void;
  onEditClick: (user: UserItem) => void;
  highlightEmail?: string;
  highlightMobile?: string;
}

const UserList: React.FC<UserListProps> = ({ onAddClick, onEditClick, highlightEmail, highlightMobile }) => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
   const [showPopup, setShowPopup] = useState<number | null>(null);

  const usersPerPage = 10;

  const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`${baseUrl}/users/allusers`, {
        params: { page, limit: usersPerPage }
      });
      setUsers(response.data.users || []);
      setTotalUsers(response.data.pagination?.totalUsers || 0);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (err) {
      setError('Failed to fetch users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage]);

  const handleDelete = async () => {
  if (showPopup === null) return;

  try {
    await axios.delete(`${baseUrl}/users/removeuser/${showPopup}`);
    fetchUsers(currentPage);
    toast.success('User deleted successfully');
  } catch (err) {
    setError('Failed to delete user');
    toast.error('Failed to delete user');
    console.error('Error deleting user:', err);
  } finally {
    setShowPopup(null);
  }
};


  const handleDeactivate = async (userId: number) => {
    try {
      await axios.put(`${baseUrl}/users/deactivateuser/${userId}`);
      setUsers(prevUsers =>
       prevUsers.map(user =>
        user.userid === userId ? { ...user, isactive: user.isactive === 1 ? 0 : 1 } : user
  )
);
    } catch (err) {
      setError('Failed to deactivate user');
      console.error('Error deactivating user:', err);
    }
  };

  const handleActivate = async (userId: number) => {
    try {
      await axios.put(`${baseUrl}/users/activateuser/${userId}`);
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.userid === userId ? { ...user, isactive: 1 } : user
        )
      );
    } catch (err) {
      setError('Failed to activate user');
      console.error('Error activating user:', err);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.mobile.includes(searchTerm)
  );

  const highlightedUsers = filteredUsers.filter(user =>
    (highlightEmail && user.email === highlightEmail) ||
    (highlightMobile && user.mobile === highlightMobile)
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Users</h2>
        <div className="flex gap-3">
          <button
            onClick={() => onAddClick()}
            className="bg-[#e52b34] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition duration-200 ease-in-out"
          >
            + Add User
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="mb-4 flex items-center gap-3">
        <input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <span className="text-sm text-gray-500">
          Showing {users.length} of {totalUsers} users
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Mobile
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created On
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{' '}
                  Loading users...
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-6 text-gray-400">
                  No users found.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr
                  key={user.userid}
                  className={`hover:bg-gray-50 ${
                    (highlightEmail && user.email === highlightEmail) ||
                    (highlightMobile && user.mobile === highlightMobile)
                      ? 'bg-yellow-100'
                      : ''
                  }`}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.userid}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {user.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.mobile}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                    {user.usertype}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap flex items-center gap-3">
                    <ToggleSwitch
                      checked={user.isactive === 1}
                      disabled={loading}
                      onChange={() => {
                        if (user.isactive === 1) {
                          handleDeactivate(user.userid);
                        } else {
                          handleActivate(user.userid);
                        }
                      }}
                      tooltipActive="Click to inactive"
                      tooltipInactive="Click to active"
                    />
                    
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_on).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-x-4">
                    <button
                      onClick={() => onEditClick(user)}
                      className="text-blue-600 hover:text-blue-900 transition duration-200"
                    >
                      Edit
                    </button>

                   <button
  onClick={() => setShowPopup(user.userid)}
  className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded">
  Delete
</button>

                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-md ${
              currentPage === 1 ? 'bg-gray-200 cursor-not-allowed' : 'bg-gray-300 hover:bg-gray-400'
            }`}
          >
            Previous
          </button>

          <span className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-md ${
              currentPage === totalPages ? 'bg-gray-200 cursor-not-allowed' : 'bg-gray-300 hover:bg-gray-400'
            }`}
          >
            Next
          </button>
        </div>
      )}
      {<ConfirmationModal
  isOpen={showPopup !== null}
  onClose={() => setShowPopup(null)}
  onConfirm={handleDelete} 
  title="Confirm Delete"
  message="Are you sure you want to delete this user?"
/>

      
      }
    </div>
  );
};

export default UserList;
