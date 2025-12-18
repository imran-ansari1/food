import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
// import api from '../../Api';
import { testimonialItem } from '../../utils/index';

interface CreateTestimonialProps {
  onBack: () => void;
  initialValues?: testimonialItem;
}

const validationSchema = Yup.object().shape({
  author_name: Yup.string().required('Author name is required'),
  author_designation: Yup.string().required('Designation is required'),
  testimonial_text: Yup.string().required('Testimonial is required'),
  rating: Yup.number()
    .required('Rating is required')
    .min(1, 'Minimum rating is 1')
    .max(5, 'Maximum rating is 5'),
  author_image: Yup.mixed()
    .nullable()
    .test('fileType', 'Only image files are allowed', (value) => {
      if (!value) return true;
      return value instanceof File;
    }),
});

const CreateTestimonial: React.FC<CreateTestimonialProps> = ({ onBack, initialValues }) => {
  const formInitialValues = initialValues
    ? {
        author_name: initialValues.author_name,
        author_designation: initialValues.author_designation,
        testimonial_text: initialValues.testimonial_text,
        rating: initialValues.rating,
        author_image: null as File | null,
      }
    : {
        author_name: '',
        author_designation: '',
        testimonial_text: '',
        rating: 5,
        author_image: null as File | null,
      };

const handleSubmit = async (
  values: typeof formInitialValues,
  { setSubmitting, setErrors }: any
) => {
  const formData = new FormData();
  formData.append('author_name', values.author_name);
  formData.append('author_designation', values.author_designation);
  formData.append('testimonial_text', values.testimonial_text);
  formData.append('rating', String(values.rating));
  if (values.author_image) {
    formData.append('author_image', values.author_image);
  }

  const token = localStorage.getItem('token');
  const baseURL = import.meta.env.VITE_API_BASE_URL;

  try {
    const headers: any = {
      'Content-Type': 'multipart/form-data',
    };
    if (token) {
      headers['x-access-token'] = token;
    }

    if (initialValues) {
      await axios.put(`${baseURL}testimonials/update/${initialValues.testimonial_Id}`,
        formData,
        { headers }
      );
    } else {
      await axios.post(
        `${baseURL}testimonials/add`,
        formData,
        { headers }
      );
    }
    onBack();
  } catch (err: any) {
    let msg = 'Failed to save testimonial.';
    if (err.response?.data?.err) msg = err.response.data.err;
    else if (typeof err.response?.data === 'string') msg = err.response.data;
    setErrors({ submit: msg });
  } finally {
    setSubmitting(false);
  }
};


  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {initialValues ? 'Edit Testimonial' : 'Create Testimonial'}
        </h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700"
          onClick={onBack}
        >
          ⬅ Back to Testimonials
        </button>
      </div>

      <Formik
        initialValues={formInitialValues}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, setFieldValue }) => {
          const typedErrors = errors as typeof errors & { submit?: string };
          return (
            <Form className="grid grid-cols-1 gap-4 max-w-xl bg-white p-6 rounded-lg shadow-md">
              <label htmlFor="author_name" className="text-gray-700 text-sm font-medium">
                Author Name *
              </label>
              <Field
                id="author_name"
                name="author_name"
                placeholder="Enter author name"
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage name="author_name" component="div" className="text-red-600 text-sm mt-1" />

              <label htmlFor="author_designation" className="text-gray-700 text-sm font-medium">
                Designation *
              </label>
              <Field
                id="author_designation"
                name="author_designation"
                placeholder="Enter designation"
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage
                name="author_designation"
                component="div"
                className="text-red-600 text-sm mt-1"
              />

              <label htmlFor="testimonial_text" className="text-gray-700 text-sm font-medium">
                Testimonial Text *
              </label>
              <Field
                as="textarea"
                id="testimonial_text"
                name="testimonial_text"
                placeholder="Enter testimonial"
                rows={4}
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage
                name="testimonial_text"
                component="div"
                className="text-red-600 text-sm mt-1"
              />

              <label htmlFor="rating" className="text-gray-700 text-sm font-medium">
                Rating (1–5) *
              </label>
              <Field
                as="select"
                id="rating"
                name="rating"
                className="border border-gray-300 p-3 rounded-md w-full"
              >
                {[1, 2, 3, 4, 5].map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </Field>
              <ErrorMessage name="rating" component="div" className="text-red-600 text-sm mt-1" />

              <label htmlFor="author_image" className="text-gray-700 text-sm font-medium">
                Author Image
              </label>
              <input
                id="author_image"
                name="author_image"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0];
                  setFieldValue('author_image', file);
                }}
                className="border border-gray-300 p-3 rounded-md w-full"
              />
              <ErrorMessage name="author_image" component="div" className="text-red-600 text-sm mt-1" />

              {typedErrors.submit && (
                <div className="text-red-600 text-sm mt-2">{typedErrors.submit}</div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#e52b34] text-white py-3 px-6 rounded-md hover:bg-red-700 transition duration-200 ease-in-out font-semibold text-lg mt-4 disabled:opacity-50"
              >
                {isSubmitting
                  ? initialValues
                    ? 'Updating...'
                    : 'Saving...'
                  : initialValues
                  ? 'Update Testimonial'
                  : 'Save Testimonial'}
              </button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
};

export default CreateTestimonial;