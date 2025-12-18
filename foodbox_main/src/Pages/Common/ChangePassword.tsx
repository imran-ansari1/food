import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { useNavigate } from 'react-router-dom';
import RestaurantDashbaordNavigation from '../../Components/restaurant/RestaurantDashbaordNavigation';
import UserDashboardNavigation from '../../Components/user/UserDashboardNavigation';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';

const ChangePassword: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false); 
  const userType = localStorage.getItem('userType');
  const userId = localStorage.getItem('userid');
  const navigate = useNavigate();

  const validationSchema = Yup.object({
    current_password: Yup.string().required('Current password is required'),
    new_password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('New password is required'),
    confirm_password: Yup.string()
      .oneOf([Yup.ref('new_password')], 'Passwords must match')
      .required('Confirm password is required'),
  });

  const handleSubmit = async (values: any, { setSubmitting, setStatus }: any) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}users/changepassword`, {
        userid: userId,
        oldPassword: values.current_password,
        newPassword: values.new_password,
      });

      setStatus({ success: 'Password changed successfully.' });
      navigate('/');
    } catch (error: any) {
      setStatus({ error: error.response?.data?.message || 'Failed to change password.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Breadcrumb title="Change Password" paths={[{ name: 'Home', url: '/' }, { name: 'Change Password' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            {userType === 'restaurant' ? (
              <RestaurantDashbaordNavigation />
            ) : userType === 'admin' ? (
              <AdminDashboardNavigation />
            ) : (
              <UserDashboardNavigation />
            )}

            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6 capitalize">Change Password</h2>

              <Formik
                initialValues={{
                  current_password: '',
                  new_password: '',
                  confirm_password: '',
                }}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
              >
                {({ isSubmitting, status }) => (
                  <Form className="space-y-5 max-w-lg">
                    <div>
                      <label className="block font-medium mb-1">Current Password</label>
                      <Field
                        type={showPassword ? 'text' : 'password'}
                        name="current_password"
                        className="border p-2 rounded w-full"
                      />
                      <ErrorMessage name="current_password" component="div" className="text-red-600 text-sm" />
                    </div>

                    <div>
                      <label className="block font-medium mb-1">New Password</label>
                      <Field
                        type={showPassword ? 'text' : 'password'}
                        name="new_password"
                        className="border p-2 rounded w-full"
                      />
                      <ErrorMessage name="new_password" component="div" className="text-red-600 text-sm" />
                    </div>

                    <div>
                      <label className="block font-medium mb-1">Confirm New Password</label>
                      <Field
                        type={showPassword ? 'text' : 'password'}
                        name="confirm_password"
                        className="border p-2 rounded w-full"
                      />
                      <ErrorMessage name="confirm_password" component="div" className="text-red-600 text-sm" />
                    </div>

                   
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="showPassword"
                        checked={showPassword}
                        onChange={() => setShowPassword(!showPassword)}
                        className="h-4 w-4"
                      />
                      <label htmlFor="showPassword" className="block font-medium mb-1">
                        Show Password
                      </label>
                    </div>

                    {/* ✅ Success or Error Message */}
                    {status?.success && (
                      <div className="text-green-600 bg-green-100 p-2 rounded">{status.success}</div>
                    )}
                    {status?.error && (
                      <div className="text-red-600 bg-red-100 p-2 rounded">{status.error}</div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-[#e52b34] text-white px-6 py-2 rounded hover:bg-red-700 transition"
                    >
                      {isSubmitting ? 'Updating...' : 'Update Password'}
                    </button>
                  </Form>
                )}
              </Formik>
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default ChangePassword;
