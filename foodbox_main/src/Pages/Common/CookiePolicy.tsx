import React from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';

const CookiePolicy: React.FC = () => (
  <>
    <Breadcrumb
      title="Cookie Policy"
      paths={[
        { name: 'Home', url: '/' },
        { name: 'Cookie Policy' }
      ]}
    />

    <section className="ftco-section ftco-wrap-about ftco-no-pb ftco-no-pt bg-gray-100 min-h-screen">
      <div className="container">
        <div className="row no-gutters">
          <div className="col-md-12 wrap-about py-5 ftco-animate img fadeInUp ftco-animated">
            <div className="row pb-5 pb-md-0">
              <div className="col-lg-8 mx-auto">
                <div className="heading-section mb-4">
                  <span className="subheading">Legal</span>
                  <h2 className="mb-4 text-3xl font-semibold text-gray-800">Cookie Policy</h2>
                </div>

                <div className="content text-gray-700 space-y-6">
                  <p>
                    At <strong>Meal 24x7</strong>, we use cookies to enhance your experience and ensure the platform runs effectively. This policy outlines how and why we use cookies.
                  </p>

                  <h3 className="text-xl font-medium">1. What are Cookies?</h3>
                  <p>
                    Cookies are small text files stored on your device when you visit a website. They help the site remember information about your visit.
                  </p>

                  <h3 className="text-xl font-medium">2. How We Use Cookies</h3>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>To remember your preferences and settings</li>
                    <li>To understand how you interact with our website</li>
                    <li>To improve user experience and functionality</li>
                  </ul>

                  <h3 className="text-xl font-medium">3. Managing Cookies</h3>
                  <p>
                    You can manage or disable cookies through your browser settings. However, disabling cookies may affect the functionality of our services.
                  </p>

                  <h3 className="text-xl font-medium">4. Updates to This Policy</h3>
                  <p>
                    We may update this cookie policy periodically. Please revisit this page to stay informed about our use of cookies.
                  </p>

                  <h3 className="text-xl font-medium">5. Contact Us</h3>
                  <p>
                    If you have any questions about our cookie practices, please email us at{' '}
                    <a href="mailto:support@meal24x7.com" className="text-[#e52b34] hover:underline">
                      support@meal24x7.com
                    </a>.
                  </p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default CookiePolicy;
