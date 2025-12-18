import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Breadcrumb from '../../Components/shared/BreadCrumb';

const RegisterUser: React.FC = () => {
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const initialValues = {
    name: '',
    email: '',
    password: '',
    mobile: '',
    termsAccepted: false,
  };

  const validationSchema = Yup.object({
    name: Yup.string().required('Name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
    mobile: Yup.string()
      .matches(/^[0-9]{10}$/, 'Mobile must be 10 digits')
      .required('Mobile is required'),
    termsAccepted: Yup.bool().oneOf([true], 'You must accept the terms of use'),
  });

  const handleSubmit = async (values: typeof initialValues) => {
    setFormError('');
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}users/adduser`, {
        name: values.name,
        email: values.email,
        password: values.password,
        mobile: values.mobile,
      });
      setIsSuccess(true);
      setModalMessage('User registered successfully.');
      setModalOpen(true);
    } catch (error: any) {
      setIsSuccess(false);
      setModalMessage(error.response?.data?.message || 'Failed to register user.');
      setModalOpen(true);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    if (isSuccess) {
      navigate('/login');
    }
  };

  return (
    <>
      <Breadcrumb
        title="Register User"
        paths={[
          { name: 'Home', url: '/' },
          { name: 'Register User' }
        ]}
      />

      {/* Compact Modal (matches RegisterRestaurant) */}
      {modalOpen && (
        <div className="fixed top-6 right-6 z-50">
          <div
            className={`max-w-xs w-full h-20 p-2 rounded-lg shadow-lg border flex flex-col justify-between
              ${isSuccess
                ? 'bg-green-50 border-green-500 text-green-800'
                : 'bg-red-50 border-red-500 text-red-800'}
            `}
          >
            <div>
              <div className="font-semibold text-sm mb-0.5">
                {isSuccess ? 'Success' : 'Failed'}
              </div>
              <div className="text-xs leading-tight truncate">
                {modalMessage}
              </div>
            </div>
            <div className="flex justify-end mt-1">
              <button
                onClick={handleModalClose}
                className={`px-2 py-0 rounded text-[10px] font-semibold transition
                  ${isSuccess
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : 'bg-red-500 text-white hover:bg-red-600'}`}
                style={{ height: '18px', lineHeight: '16px', minWidth: '36px' }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="container mx-auto px-4">
          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-3xl font-semibold text-center text-gray-800 mb-6">
              Register New User
            </h2>
            <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
              {({ isSubmitting }) => (
                <Form className="space-y-5">
                  <div>
                    <label htmlFor="name" className="block mb-1 font-medium text-gray-700">
                      Name
                    </label>
                    <Field
                      type="text"
                      name="name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#e52b34] focus:outline-none"
                    />
                    <ErrorMessage name="name" component="div" className="text-red-600 text-sm mt-1" />
                  </div>
                  <div>
                    <label htmlFor="email" className="block mb-1 font-medium text-gray-700">
                      Email
                    </label>
                    <Field
                      type="email"
                      name="email"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#e52b34] focus:outline-none"
                    />
                    <ErrorMessage name="email" component="div" className="text-red-600 text-sm mt-1" />
                  </div>
                  <div>
                    <label htmlFor="password" className="block mb-1 font-medium text-gray-700">
                      Password
                    </label>
                    <Field
                      type="password"
                      name="password"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#e52b34] focus:outline-none"
                    />
                    <ErrorMessage name="password" component="div" className="text-red-600 text-sm mt-1" />
                  </div>
                  <div>
                    <label htmlFor="mobile" className="block mb-1 font-medium text-gray-700">
                      Mobile
                    </label>
                    <Field
                      type="text"
                      name="mobile"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#e52b34] focus:outline-none"
                    />
                    <ErrorMessage name="mobile" component="div" className="text-red-600 text-sm mt-1" />
                  </div>
                  <div className="flex items-start">
                    <Field type="checkbox" name="termsAccepted" className="mt-1 mr-2" />
                    <label className="text-sm text-gray-700">
                      I accept the{' '}
                      <Link to="/term-of-use" className="text-[#e52b34] hover:underline">
                        Terms of Use
                      </Link>
                      {' '}and{' '}
                      <Link to="/privacy-policy" className="text-[#e52b34] hover:underline">
                        Privacy Policy
                      </Link>
                    </label>
                  </div>
                  <ErrorMessage name="termsAccepted" component="div" className="text-red-600 text-sm mt-1" />
                  {formError && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded text-sm">
                      {formError}
                    </div>
                  )}
                  <div className="text-center">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#e52b34] text-white py-2 px-4 rounded-md hover:bg-red-700 transition"
                    >
                      {isSubmitting ? 'Registering...' : 'Register'}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
            <div className="mt-6 text-center text-sm text-gray-700 space-y-2">
              <p>
                Already have an account?{' '}
                <Link to="/login" className="text-[#e52b34] hover:underline">
                  Login
                </Link>
              </p>
              <p>
                Want to register a restaurant?{' '}
                <Link to="/register-restaurant" className="text-[#e52b34] hover:underline">
                  Register a Restaurant
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default RegisterUser;
