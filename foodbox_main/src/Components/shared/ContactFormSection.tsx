import React, { useState } from 'react';
import axios from 'axios';

const ContactFormSection: React.FC = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('idle');
    setError(null);
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}contact/createcontact`, {
        ...form,
        userid: null, // or omit if not needed
      });
      setStatus('success');
      setForm({ name: '', email: '', mobile: '', subject: '', message: '' });
    } catch (err: any) {
      setStatus('error');
      setError(err?.response?.data?.message || 'Failed to send message');
    }
  };

  return (
    <section className="ftco-section ftco-no-pt contact-section">
      <div className="container">
        <div className="row d-flex align-items-stretch no-gutters">
          <div className="col-md-6 p-5 order-md-last">
            <h2 className="h4 mb-5 font-weight-bold">Contact Us</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <input type="text" name="name" className="form-control" placeholder="Your Name" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <input type="email" name="email" className="form-control" placeholder="Your Email" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <input type="text" name="mobile" className="form-control" placeholder="Your Mobile (optional)" value={form.mobile} onChange={handleChange} />
              </div>
              <div className="form-group">
                <input type="text" name="subject" className="form-control" placeholder="Subject" value={form.subject} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <textarea name="message" className="form-control" cols={30} rows={7} placeholder="Message" value={form.message} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <input type="submit" value="Send Message" className="btn btn-primary py-3 px-5" />
              </div>
              {status === 'success' && <div className="alert alert-success">Message sent successfully!</div>}
              {status === 'error' && <div className="alert alert-danger">{error}</div>}
            </form>
          </div>
          <div className="col-md-6 d-flex align-items-stretch">
            <div id="map" style={{ width: '100%', height: '100%', backgroundColor: '#e5e3df', position: 'relative' }}>
              {/* You can replace this with a Google Maps embed or iframe */}
              <div className="gm-err-container">
                <div className="gm-err-content">
                  <div className="gm-err-icon">
                    <img
                      src="https://maps.gstatic.com/mapfiles/api-3/images/icon_error.png"
                      alt="Map error"
                      draggable="false"
                      style={{ userSelect: 'none' }}
                    />
                  </div>
                  <div className="gm-err-title">Oops! Something went wrong.</div>
                  <div className="gm-err-message">
                    This page didn't load Google Maps correctly. See the JavaScript console for technical details.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactFormSection;
