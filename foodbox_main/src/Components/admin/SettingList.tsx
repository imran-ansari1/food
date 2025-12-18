import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ToggleSwitch from '../../Components/admin/ToggleSwitch';
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from 'react-toastify';

interface SettingItem {
  setting_id: number;
  setting_name: string;
  setting_value: string;
  isactive: number;
  created_on?: string;
  updated_on?: string;
}

interface Props {
  onAddClick: () => void;
  onEditClick: (item: SettingItem) => void;
}

const SettingList: React.FC<Props> = ({ onAddClick, onEditClick }) => {
  const [settings, setSettings] = useState<SettingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPopup, setShowPopup] = useState<number | null>(null);


  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:4000/settings/allsettings');
      setSettings(res.data);
    } catch (err) {
      setError('Failed to fetch settings.');
    } finally {
      setLoading(false);
    }
  };


  const handleDelete = async (id: number) => {
    if (showPopup === null) return;{
      try {
        await axios.delete(`http://localhost:4000/settings/removesetting/${id}`);
        fetchSettings();
        setShowPopup(null);
        toast.success('Setting deleted successfully');
      } catch (err) {
        setError('Failed to delete setting.');
        console.error(err);
        toast.error('Failed to delete setting');
      }
    }
  };

  const filteredSettings = settings.filter(setting =>
    setting.setting_name.toLowerCase().includes(searchTerm.toLowerCase())
  );


const handleActivate = async (settingId: number) => {
  try {
    setSettings(prev =>
      prev.map(s => (s.setting_id === settingId ? { ...s, isactive: 1 } : s))
    );
    await axios.put(`http://localhost:4000/settings/activatesetting/${settingId}`);
  } catch {
    setError('Failed to activate setting.');
    fetchSettings();
  }
};

const handleDeactivate = async (settingId: number) => {
  try {
    setSettings(prev =>
      prev.map(s => (s.setting_id === settingId ? { ...s, isactive: 2 } : s))
    );
    await axios.put(`http://localhost:4000/settings/deactivatesetting/${settingId}`);
  } catch {
    setError('Failed to deactivate setting.');
    fetchSettings();
  }
};


  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
        <button
          onClick={onAddClick}
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition"
        >
          + Add Setting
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
          placeholder="Search settings..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Setting ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Setting Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{' '}
                  Loading settings...
                </td>
              </tr>
            ) : filteredSettings.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-400">No settings found.</td>
              </tr>
            ) : (
              filteredSettings.map(setting => (
                <tr key={setting.setting_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{setting.setting_id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{setting.setting_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{setting.setting_value}</td>
            <td className="px-6 py-4">
              <ToggleSwitch
                checked={setting.isactive === 1}
                onChange={() => {
                 if (setting.isactive === 1) {
                  handleDeactivate(setting.setting_id);
                 } else if (setting.isactive === 2 || setting.isactive === 4) {
                  handleActivate(setting.setting_id);
                 }
               }}
               tooltipActive="Click to deactivate"
               tooltipInactive="Click to activate"
               disabled={
                ![1, 2, 4].includes(setting.isactive)
               }
              />
            </td>

                  <td className="px-6 py-4 text-sm flex gap-x-4">
                    <button
                      onClick={() => onEditClick(setting)}
                      className="text-blue-600 hover:text-blue-900 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowPopup(setting.setting_id)}
                      className="text-red-600 hover:text-red-900 transition"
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
        message="Are you sure you want to delete this setting?"
      />
    </div>
  );
};

export default SettingList;
