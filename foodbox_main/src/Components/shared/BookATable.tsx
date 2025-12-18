import React, { useState } from 'react';

const BookATable: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    checkIn: '',
    time: '',
    guests: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Booking Submitted:', formData);
  };

  return (
    <section className="ftco-section ftco-wrap-about bg-primary ftco-no-pb ftco-no-pt">
      <div className="container">
        <div className="row no-gutters">
          <div className="col-sm-12 p-4 p-md-5 d-flex align-items-center justify-content-center bg-primary">
            <form className="appointment-form" onSubmit={handleSubmit}>
              <h3 className="mb-3 text-white">Book your Table</h3>
              <div className="row justify-content-center">
                <div className="col-md-4">
                  <div className="form-group">
                    <input
                      type="text"
                      className="form-control"
                      name="name"
                      placeholder="Name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="form-group">
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="form-group">
                    <input
                      type="text"
                      className="form-control"
                      name="phone"
                      placeholder="Phone"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="form-group">
                    <div className="input-wrap">
                      <div className="icon"><span className="fa fa-calendar"></span></div>
                      <input
                        type="text"
                        className="form-control"
                        name="checkIn"
                        placeholder="Check-In"
                        value={formData.checkIn}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="form-group">
                    <div className="input-wrap">
                      <div className="icon"><span className="fa fa-clock-o"></span></div>
                      <input
                        type="text"
                        className="form-control"
                        name="time"
                        placeholder="Time"
                        value={formData.time}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="form-group">
                    <div className="form-field">
                      <div className="select-wrap">
                        <div className="icon"><span className="fa fa-chevron-down"></span></div>
                        <select
                          name="guests"
                          className="form-control"
                          value={formData.guests}
                          onChange={handleChange}
                        >
                          <option value="">Guest</option>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="form-group">
                    <input
                      type="submit"
                      value="Book Your Table Now"
                      className="btn btn-white py-3 px-4"
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BookATable;
