import React, { useState, useEffect } from "react";
import axios from "axios";
import { categoryItem } from "../../utils";
import ToggleSwitch from "../../Components/admin/ToggleSwitch";
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from "react-toastify";

interface CategoryListProps {
  onAddClick: () => void;
  onEditClick: (item: categoryItem) => void;
}

const CategoryList: React.FC<CategoryListProps> = ({
  onAddClick,
  onEditClick,
}) => {
  const [categories, setCategories] = useState<categoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showPopup, setShowPopup] = useState<number | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}category/getallcategories`
      );
      const normalized = response.data.map((cat: any) => ({
        ...cat,
        isactive: cat.isactive === 1,
      }));
      setCategories(normalized);
    } catch (err: any) {
      setError("Failed to fetch categories");
      console.error("Error fetching categories:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
      if (showPopup === null) return;
      const categoryToDelete = categories.find((cat) => cat.category_id === showPopup);
      try {await axios.delete(`${import.meta.env.VITE_API_BASE_URL}category/deletecategory/${showPopup}`);
        setCategories((prev) =>prev.filter((cat) => cat.category_id !== showPopup));
         toast.success(`Category "${categoryToDelete?.category_name}" deleted successfully`); 
      } catch (err: any) {
        setError("Failed to delete category");
        console.error("Error deleting category:", err);
      }finally {
        setShowPopup(null);
      }
    
  };

  const toggleStatus = async (category: categoryItem) => {
    try {
      setError(""); // Clear previous errors
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}category/togglestatus/${
          category.category_id
        }`
      );
      setCategories((prev) =>
        prev.map((item) =>
          item.category_id === category.category_id
            ? { ...item, isactive: !item.isactive }
            : item
        )
      ); // Refresh the list
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error || "Failed to update category status";
      setError(errorMessage);
      console.error("Error updating status:", err);
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.category_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Categories</h2>
        <button
          onClick={onAddClick}
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition duration-200 ease-in-out"
        >
          + Add Category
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
          placeholder="Search categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created On
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Updated On
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{" "}
                  Loading categories...
                </td>
              </tr>
            ) : filteredCategories.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-400">
                  No categories found.
                </td>
              </tr>
            ) : (
              filteredCategories.map((category) => (
                <tr key={category.category_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {category.category_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {category.category_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <ToggleSwitch
                      checked={category.isactive}
                      onChange={() => toggleStatus(category)}
                      tooltipActive="Click to deactivate"
                      tooltipInactive="Click to activate"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(category.created_on).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(category.updated_on).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-x-4">
                    <button
                      onClick={() => onEditClick(category)}
                      className="text-blue-600 hover:text-blue-900 transition duration-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowPopup(category.category_id)}
                      className="text-red-600 hover:text-red-900 transition duration-200"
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
      {<ConfirmationModal
        isOpen={showPopup !== null}
        onClose={() => setShowPopup(null)}
        onConfirm={handleDelete} 
        title="Confirm Delete"
        message="Are you sure you want to delete this category?"/>
      }
    </div>
  );
};

export default CategoryList;
