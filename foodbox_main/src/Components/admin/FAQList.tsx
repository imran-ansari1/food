import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaqItem } from "../../utils/index";
import { toast } from "react-toastify";
import ConfirmationModal from "../modals/ConfirmationModal";

interface FaqListProps {
  onAddClick: () => void;
  onEditClick: (item: FaqItem) => void;
}

const FaqList: React.FC<FaqListProps> = ({ onAddClick, onEditClick }) => {
  const [allFaqs, setAllFaqs] = useState<FaqItem[]>([]);
  const [displayedFaqs, setDisplayedFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showPopup, setShowPopup] = useState<number | null>(null);

  // Fetch all FAQs once
  useEffect(() => {
    const fetchAllFaqs = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}faqs/all`
        );
        setAllFaqs(res.data);
        setDisplayedFaqs(res.data);
        setError(""); // clear error if success
      } catch {
        setError("Failed to fetch FAQs");
      } finally {
        setLoading(false);
      }
    };
    fetchAllFaqs();
  }, []);

  // Filter FAQs client-side when searchTerm changes
  useEffect(() => {
    if (!searchTerm.trim()) {
      setDisplayedFaqs(allFaqs);
      return;
    }
    const lower = searchTerm.toLowerCase();
    setDisplayedFaqs(
      allFaqs.filter(
        (faq) =>
          faq.faq_id.toString().includes(lower) ||
          faq.question.toLowerCase().includes(lower) ||
          faq.answer.toLowerCase().includes(lower) ||
          faq.type.toLowerCase().includes(lower)
      )
    );
  }, [searchTerm, allFaqs]);

  const handleDelete = async (faq_id: number) => {
    if (!faq_id || showPopup === null) return;
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}faqs/delete/${faq_id}`
      );
      const updated = allFaqs.filter((item) => item.faq_id !== faq_id);
      setAllFaqs(updated);
      setDisplayedFaqs(
        updated.filter(
          (faq) =>
            faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
            faq.type.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      setShowPopup(null);
      toast.success("FAQ deleted successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete FAQ");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">FAQ List</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Add FAQ
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search FAQs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Error & No Data Messages */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}
      {!error && !loading && displayedFaqs.length === 0 && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          No FAQs available. Please add some FAQs.
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">FAQ ID</th>
              <th className="px-4 py-3">Question</th>
              <th className="px-4 py-3">Answer</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{" "}
                  Loading...
                </td>
              </tr>
            ) : (
              displayedFaqs.map((item) => (
                <tr key={item.faq_id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{item.faq_id}</td>
                  <td className="px-4 py-3 text-green-600 font-semibold">
                    {item.question}
                  </td>
                  <td className="px-4 py-3">{item.answer}</td>
                  <td className="px-4 py-3">{item.type}</td>
                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => onEditClick(item)}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowPopup(item.faq_id)}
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
        message="Are you sure you want to delete this FAQ?"
      />
    </div>
  );
};

export default FaqList;
