import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { UserItem } from '../../utils';

interface CreateUserProps {
  onBack: () => void;
  initialValues?: UserItem;
  isEdit: boolean;
}

const validationSchema = Yup.object().shape({
  name: Yup.string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must not exceed 50 characters'),
  email: Yup.string()
    .required('Email is required')
    .email('Invalid email format'),
  mobile: Yup.string()
    .required('Mobile number is required')
    .matches(/^[0-9]{10}$/, 'Mobile number must be 10 digits'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  usertype: Yup.string()
    .required('User type is required')
    .oneOf(['admin', 'restaurant', 'user'], 'Invalid user type')
});

const CreateUser: React.FC<CreateUserProps> = ({ onBack, initialValues, isEdit }) => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const formInitialValues = initialValues
    ? {
        ...initialValues,
        password: initialValues.password // Show existing password in edit mode
      }
    : {
        name: '',
        email: '',
        mobile: '',
        password: '',
        usertype: 'user'
      };

  const handleSubmit = async (values: typeof formInitialValues, { setSubmitting, setErrors }: any) => {
    setSubmitError(null);
    try {
      if (isEdit && initialValues) {
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}users/updateusers`, {
          ...values,
          userid: initialValues.userid
        });
      } else {
        const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');
        const endpoint = values.usertype === 'restaurant' 
          ? 'users/add-restaurant' 
          : 'users/adduser';
        await axios.post(`${baseUrl}/${endpoint}`, values);
      }
      onBack();
    } catch (err: any) {
      let errorMessage = 'Failed to save user.';
      if (err.response) {
        const status = err.response.status;
        const data = err.response.data;
        if (status === 400 && data.message === "Both Email and Mobile Number are already registered.") {
          setErrors({ 
            email: 'Email and mobile are already registered',
            mobile: 'Email and mobile are already registered'
          });
          return;
        } else if (status === 401 || (status === 400 && data.message === "Email already exists.")) {
          setErrors({ email: 'Email already exists' });
          return;
        } else if (status === 402 || (status === 400 && data.message === "Mobile number already exists.")) {
          setErrors({ mobile: 'Mobile number already exists' });
          return;
        } else if (status === 409) {
          setErrors({ email: data.message || 'Email already exists' });
          return;
        } else if (data.message) {
          errorMessage = data.message;
        }
      }
      setSubmitError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? 'Edit User' : 'Create User'}
        </h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700 transition duration-200 ease-in-out"
          onClick={onBack}
        >
          ⬅ Back to Users
        </button>
      </div>

      <Formik
        initialValues={formInitialValues}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, touched, setFieldValue, submitForm, values }) => (
          <Form className="grid grid-cols-1 gap-4 max-w-xl bg-white p-6 rounded-lg shadow-md">
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="text-gray-700 text-sm font-medium">
                Name *
              </label>
              <Field
                id="name"
                name="name"
                placeholder="Enter full name"
                className={`border ${errors.name && touched.name ? 'border-red-500' : 'border-gray-300'} p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
              <ErrorMessage name="name" component="div" className="text-red-600 text-sm mt-1" />
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="text-gray-700 text-sm font-medium">
                Email *
              </label>
              <Field
                id="email"
                name="email"
                type="email"
                placeholder="Enter email address"
                className={`border ${errors.email && touched.email ? 'border-red-500' : 'border-gray-300'} p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
              <ErrorMessage name="email" component="div" className="text-red-600 text-sm mt-1" />
            </div>

            {/* Mobile Field */}
            <div>
              <label htmlFor="mobile" className="text-gray-700 text-sm font-medium">
                Mobile Number *
              </label>
              <Field
                id="mobile"
                name="mobile"
                placeholder="Enter 10-digit mobile number"
                className={`border ${errors.mobile && touched.mobile ? 'border-red-500' : 'border-gray-300'} p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
              <ErrorMessage name="mobile" component="div" className="text-red-600 text-sm mt-1" />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="text-gray-700 text-sm font-medium">
                Password *
              </label>
              {isEdit ? (
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={values.password}
                    readOnly
                    className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <span
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                    title={showPassword ? "Hide Password" : "Show Password"}
                  >
                    {showPassword ? (
                      <svg /* eye-off icon */ width="20" height="20" fill="none" stroke="currentColor"><path d="M1 1l18 18M17 17L3 3" /></svg>
                    ) : (
                      <svg /* eye icon */ width="20" height="20" fill="none" stroke="currentColor"><circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="3"/></svg>
                    )}
                  </span>
                </div>
              ) : (
                <Field
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Create password (min 6 characters)"
                  className={`border ${errors.password && touched.password ? 'border-red-500' : 'border-gray-300'} p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              )}
              <ErrorMessage name="password" component="div" className="text-red-600 text-sm mt-1" />
            </div>

            {/* User Type Buttons or Save Button */}
            {!isEdit ? (
              <div className="flex gap-4 mt-2">
                <button
                  type="button"
                  className="bg-[#e52b34] text-white py-2 px-4 rounded hover:bg-red-700 font-semibold"
                  onClick={async () => {
                    await setFieldValue('usertype', 'user');
                    submitForm();
                  }}
                  disabled={isSubmitting}
                >
                  Create Regular User
                </button>
                <button
                  type="button"
                  className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 font-semibold"
                  onClick={async () => {
                    await setFieldValue('usertype', 'restaurant');
                    submitForm();
                  }}
                  disabled={isSubmitting}
                >
                  Create Restaurant
                </button>
              </div>
            ) : (
              <button
                type="submit"
                className="bg-[#e52b34] text-white py-2 px-4 rounded hover:bg-red-700 font-semibold mt-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            )}

            {submitError && (
              <div className="text-red-600 text-sm mt-2 p-2 bg-red-50 rounded-md">
                {submitError}
              </div>
            )}
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateUser;