import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { teamItem } from '../../utils/index';

interface CreateTeamProps {
  onBack: () => void;
  initialValues?: teamItem;
}

const getValidationSchema = (isEdit: boolean) =>
  Yup.object().shape({
    name: Yup.string().required('Name is required'),
    designation: Yup.string().required('Designation is required'),
    department: Yup.string().required('Department is required'),
    description: Yup.string().required('Description is required'),
    sequence: Yup.number()
      .required('Sequence is required')
      .min(1, 'Minimum sequence is 1'),
    linkedin: Yup.string().url('Must be a valid URL').nullable(),
    portfolio: Yup.string().url('Must be a valid URL').nullable(),
    twitter: Yup.string().url('Must be a valid URL').nullable(),
    image: isEdit
      ? Yup.mixed().nullable()
      : Yup.mixed()
          .required('Photo is required')
          .test('fileType', 'Only image files are allowed', (value) => {
            if (!value) return false;
            return value instanceof File;
          }),
  });

const CreateTeam: React.FC<CreateTeamProps> = ({ onBack, initialValues }) => {
  const isEdit = Boolean(initialValues);
  const formInitialValues = initialValues
    ? {
        name: initialValues.name,
        designation: initialValues.designation,
        department: initialValues.department,
        description: initialValues.description,
        sequence: initialValues.sequence,
        linkedin: initialValues.linkedin || '',
        portfolio: initialValues.portfolio || '',
        twitter: initialValues.twitter || '',
        image: null as File | null,
      }
    : {
        name: '',
        designation: '',
        department: '',
        description: '',
        sequence: 1,
        linkedin: '',
        portfolio: '',
        twitter: '',
        image: null as File | null,
      };

  const handleSubmit = async (
    values: typeof formInitialValues,
    { setSubmitting, setErrors }: any
  ) => {
    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('designation', values.designation);
    formData.append('department', values.department);
    formData.append('description', values.description);
    formData.append('sequence', String(values.sequence));
    formData.append('linkedin', values.linkedin);
    formData.append('portfolio', values.portfolio);
    formData.append('twitter', values.twitter);

    if (values.image) {
      formData.append('image', values.image);
    } else if (initialValues?.image) {
      formData.append('image', initialValues.image);
    }

    const token = localStorage.getItem('token');
    const baseURL = import.meta.env.VITE_API_BASE_URL;

    try {
      const headers: any = { 'Content-Type': 'multipart/form-data' };
      if (token) headers['x-access-token'] = token;

      if (isEdit) {
        await axios.put(
          `${baseURL}ourteam/updateteammate/${initialValues!.id}`,
          formData,
          { headers }
        );
      } else {
        await axios.post(`${baseURL}ourteam/addteammate`, formData, {
          headers,
        });
      }

      onBack();
    } catch (err: any) {
      console.error(err);
      const msg =
        err.response?.data?.message || 'Failed to save team member.';
      setErrors({ submit: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? 'Edit Team Member' : 'Create Team Member'}
        </h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700"
          onClick={onBack}
        >
          ⬅ Back to Team List
        </button>
      </div>

      <Formik
        initialValues={formInitialValues}
        validationSchema={getValidationSchema(isEdit)}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, setFieldValue }) => {
          const typedErrors = errors as typeof errors & { submit?: string };
          return (
            <Form className="grid grid-cols-1 gap-4 max-w-xl bg-white p-6 rounded-lg shadow-md">
              <label htmlFor="name">Name *</label>
              <Field
                id="name"
                name="name"
                placeholder="Enter full name"
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage name="name" component="div" className="text-red-600 text-sm" />

              <label htmlFor="designation">Designation *</label>
              <Field
                id="designation"
                name="designation"
                placeholder="Enter designation"
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage name="designation" component="div" className="text-red-600 text-sm" />

              <label htmlFor="department">Department *</label>
              <Field
                id="department"
                name="department"
                placeholder="Enter department"
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage name="department" component="div" className="text-red-600 text-sm" />

              <label htmlFor="description">Description *</label>
              <Field
                as="textarea"
                id="description"
                name="description"
                placeholder="Enter description"
                rows={4}
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage name="description" component="div" className="text-red-600 text-sm" />

              <label htmlFor="sequence">Sequence *</label>
              <Field
                id="sequence"
                name="sequence"
                type="number"
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage name="sequence" component="div" className="text-red-600 text-sm" />

              {['linkedin', 'portfolio', 'twitter'].map((field) => (
                <React.Fragment key={field}>
                  <label htmlFor={field}>
                    {field.charAt(0).toUpperCase() + field.slice(1)} URL
                  </label>
                  <Field
                    id={field}
                    name={field}
                    placeholder={`Enter ${field} URL`}
                    className="border border-gray-300 p-3 rounded-md w-full"
                  />
                  <ErrorMessage name={field} component="div" className="text-red-600 text-sm" />
                </React.Fragment>
              ))}

              <label htmlFor="image">
                Photo {isEdit ? '(leave blank to keep existing)' : '*'}
              </label>
              <input
                id="image"
                name="image"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0];
                  setFieldValue('image', file);
                }}
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage name="image" component="div" className="text-red-600 text-sm" />

              {typedErrors.submit && (
                <div className="text-red-600 text-sm mt-2">{typedErrors.submit}</div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#e52b34] text-white py-3 px-6 rounded-md hover:bg-red-700 transition duration-200 ease-in-out font-semibold text-lg mt-4 disabled:opacity-50"
              >
                {isSubmitting
                  ? isEdit
                    ? 'Updating...'
                    : 'Saving...'
                  : isEdit
                  ? 'Update Team Member'
                  : 'Save Team Member'}
              </button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
};

export default CreateTeam;