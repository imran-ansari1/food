import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from 'react-toastify';
import ConfirmationModal from '../modals/ConfirmationModal';

interface Complaint {
  cid: number;
  user_id: string;
  order_id?: string;
  email: string;
  subject?: string;
  message: string;
  status: string;
  mobile: string;
  name?: string;
  created_on?: string;
  updated_on?: string;
  isactive?: number;
}

interface ComplaintsListProps {
  onAddClick: () => void;
  onEditClick?: (complaint: Complaint) => void;
  onLoadingChange?: (loading: boolean) => void;
}

const ComplaintsList: React.FC<ComplaintsListProps> = ({ 
  onAddClick, 
  onEditClick, 
  onLoadingChange 
}) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalComplaints, setTotalComplaints] = useState(0);
  const [showDeletePopup, setShowDeletePopup] = useState<number | null>(null);

  const complaintsPerPage = 10;
  const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');

  const fetchComplaints = async (page = 1) => {
    try {
      setLoading(true);
      // Notify parent component about loading state
      onLoadingChange?.(true);
      
      const response = await axios.get(`${baseUrl}/complaints/getcomplaints`, {
        params: { page, limit: complaintsPerPage }
      });
      
      // Handle different response structures
      if (response.data.complaints) {
        setComplaints(response.data.complaints || []);
        setTotalComplaints(response.data.pagination?.totalComplaints || response.data.complaints.length);
        setTotalPages(response.data.pagination?.totalPages || 1);
      } else {
        // If response is directly an array (current structure)
        const complaintsData = Array.isArray(response.data) ? response.data : [];
        setComplaints(complaintsData);
        setTotalComplaints(complaintsData.length);
        setTotalPages(Math.ceil(complaintsData.length / complaintsPerPage));
      }
    } catch (err) {
      setError('Failed to fetch complaints');
      console.error('Error fetching complaints:', err);
    } finally {
      setLoading(false);
      // Notify parent component that loading is complete
      onLoadingChange?.(false);
    }
  };

  useEffect(() => {
    fetchComplaints(currentPage);
  }, [currentPage]);

  const handleDelete = async () => {
    if (showDeletePopup === null) return;

    try {
      await axios.put(`${baseUrl}/complaints/deletecomplaint/${showDeletePopup}`);
      fetchComplaints(currentPage);
      toast.success('Complaint deleted successfully');
    } catch (err: any) {
      setError('Failed to delete complaint');
      toast.error('Failed to delete complaint');
      console.error('Error deleting complaint:', err);
    } finally {
      setShowDeletePopup(null);
    }
  };

  const handleUpdateStatus = async (cid: number, status: string) => {
    try {
      await axios.put(`${baseUrl}/complaints/updatecomplaint/${cid}`, {
        status,
      });
      toast.success(`Complaint status updated to ${status}`);
      
      // Update local state instead of refetching
      setComplaints(prevComplaints =>
        prevComplaints.map(complaint =>
          complaint.cid === cid ? { ...complaint, status } : complaint
        )
      );
    } catch (err: any) {
      console.error("Error updating complaint status:", err);
      setError("Failed to update complaint status");
      toast.error("Failed to update complaint status");
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "resolved":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "in-progress":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredComplaints = complaints.filter(complaint =>
    complaint.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.mobile.includes(searchTerm) ||
    complaint.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Manage Complaints</h2>
        <div className="flex gap-3">
          <button
            onClick={onAddClick}
            className="bg-[#e52b34] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition duration-200 ease-in-out"
          >
            + Create New Complaint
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
          placeholder="Search complaints..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <span className="text-sm text-gray-500">
          Showing {complaints.length} of {totalComplaints} complaints
        </span>
      </div>

      {/* Fixed height container to prevent expansion effect */}
      <div className="flex-1 flex flex-col min-h-[600px]">
        <div className="overflow-x-auto flex-1">
          <table className="w-full bg-white border border-gray-200 rounded-lg h-full table-fixed">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="w-12 px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  CID
                </th>
                <th className="w-20 px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Name
                </th>
                <th className="w-32 px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="w-20 px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Mobile
                </th>
                <th className="w-40 px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Message
                </th>
                <th className="w-16 px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="w-20 px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Created
                </th>
                <th className="w-20 px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-20">
                    <div className="flex flex-col items-center">
                      <div className="animate-spin inline-block h-8 w-8 border-4 border-t-transparent border-[#e52b34] rounded-full mb-4"></div>
                      <p className="text-gray-500 text-sm">Loading complaints...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-gray-400">
                    <div className="flex flex-col items-center">
                      <svg className="w-10 h-10 mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-base font-medium">No complaints found</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {searchTerm ? 'Try adjusting your search terms' : 'Start by creating a new complaint'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredComplaints.map((complaint) => (
                    <tr key={complaint.cid} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-2 py-3 text-xs text-gray-900 truncate">
                        {complaint.cid}
                      </td>
                      <td className="px-2 py-3 text-xs font-medium text-gray-900 truncate" title={complaint.name || "N/A"}>
                        {complaint.name || "N/A"}
                      </td>
                      <td className="px-2 py-3 text-xs text-gray-500 truncate" title={complaint.email}>
                        {complaint.email}
                      </td>
                      <td className="px-2 py-3 text-xs text-gray-500 truncate">
                        {complaint.mobile}
                      </td>
                      <td className="px-2 py-3 text-xs text-gray-500 truncate" title={complaint.message}>
                        {complaint.message}
                      </td>
                      <td className="px-2 py-3">
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-xs font-medium transition-colors duration-150 ${getStatusBadgeColor(
                            complaint.status
                          )}`}
                        >
                          {complaint.status}
                        </span>
                      </td>
                      <td className="px-2 py-3 text-xs text-gray-500 truncate">
                        {complaint.created_on
                          ? new Date(complaint.created_on).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                          : "N/A"}
                      </td>
                      <td className="px-2 py-3 text-xs">
                        <div className="flex gap-1">
                          {complaint.status.toLowerCase() !== "resolved" && (
                            <button
                              onClick={() =>
                                handleUpdateStatus(complaint.cid, "Resolved")
                              }
                              className="text-green-600 hover:text-green-900 transition duration-200 text-xs"
                              title="Mark as Resolved"
                            >
                              Resolve
                            </button>
                          )}
                          <button
                            onClick={() => setShowDeletePopup(complaint.cid)}
                            className="bg-red-500 hover:bg-red-700 text-white font-bold py-0.5 px-1 rounded text-xs transition duration-200"
                            title="Delete Complaint"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {/* Fill empty rows to maintain consistent height */}
                  {filteredComplaints.length < complaintsPerPage && 
                    Array.from({ length: complaintsPerPage - filteredComplaints.length }).map((_, index) => (
                      <tr key={`empty-${index}`} className="h-12">
                        <td colSpan={8} className="px-2 py-3">&nbsp;</td>
                      </tr>
                    ))
                  }
                </>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination - Fixed at bottom */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200 bg-white">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-md transition-colors duration-150 ${
                currentPage === 1 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
              }`}
            >
              Previous
            </button>

            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </span>
              <span className="text-xs text-gray-500">
                ({filteredComplaints.length} items)
              </span>
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-md transition-colors duration-150 ${
                currentPage === totalPages 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={showDeletePopup !== null}
        onClose={() => setShowDeletePopup(null)}
        onConfirm={handleDelete}
        title="Confirm Delete"
        message="Are you sure you want to delete this complaint?"
      />
    </div>
  );
};

export default ComplaintsList;