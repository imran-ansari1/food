import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { teamItem } from '../../utils/index';
import Breadcrumb from '../../Components/shared/BreadCrumb'; 

const OurTeam: React.FC = () => {
  const [teams, setTeams] = useState<teamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <>
      <Breadcrumb
        title="Our Team"
        paths={[
          { name: 'Home', url: '/' },
          { name: 'Our Team' }
        ]}
      />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
            
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-6 text-gray-500">
              <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full" />{' '}
              Loading team members...
            </div>
          ) : teams.length === 0 ? (
            <p className="text-center text-gray-400">No team members found.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {teams.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
                >
                  <img
                    src={`${import.meta.env.VITE_API_BASE_URL}${item.image}`}
                    alt={item.name}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4 text-center">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {item.name}
                    </h3>
                    <p className="text-sm text-gray-500">{item.designation}</p>
                    {item.department && (
                      <p className="text-xs text-gray-400 mt-1">
                        {item.department}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default OurTeam;
