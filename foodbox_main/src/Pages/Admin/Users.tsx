import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import UserList from '../../Components/admin/UserList';
import CreateUser from '../../Components/admin/CreateUser';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';
import { UserItem } from '../../utils';

const Users: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editUser, setEditUser] = useState<UserItem | null>(null);

  const handleAdd = () => {
    setEditUser(null);
    setViewMode('add');
  };

  const handleEdit = (user: UserItem) => {
    setEditUser(user);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditUser(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="Users" paths={[
        { name: 'Home', url: '/' }, 
        { name: 'Users' }
      ]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && (
                <UserList onAddClick={handleAdd} onEditClick={handleEdit} />
              )}
              {(viewMode === 'add' || viewMode === 'edit') && (
                <CreateUser 
                  onBack={handleBackToList} 
                  initialValues={editUser ?? undefined}
                  isEdit={viewMode === 'edit'}
                />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Users;