import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { teamItem } from '../../utils/index';
import TeamsList from '../../Components/admin/TeamsList';
import CreateTeam from '../../Components/admin/CreateTeam';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';

const Teams: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<teamItem | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: teamItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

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
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && (
                <TeamsList
                  onAddClick={handleAdd}
                  onEditClick={handleEdit}
                />
              )}

              {viewMode === 'add' && (
                <CreateTeam
                  onBack={handleBackToList}
                />
              )}

              {viewMode === 'edit' && editItem && (
                <CreateTeam
                  onBack={handleBackToList}
                  initialValues={editItem}
                />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Teams;