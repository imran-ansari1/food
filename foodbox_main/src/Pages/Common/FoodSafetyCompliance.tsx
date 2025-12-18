import React from "react";
import Breadcrumb from "../../Components/shared/BreadCrumb";

const FoodSafetyCompliance: React.FC = () => (
  <>
    <Breadcrumb
      title="Food Safety Compliance"
      paths={[{ name: "Home", url: "/" }, { name: "Food Safety Compliance" }]}
    />
    <section className="ftco-section ftco-wrap-about ftco-no-pb ftco-no-pt bg-gray-50 min-h-screen">
      <div className="container">
        <div className="row no-gutters">
          <div className="col-md-12 wrap-about py-5 ftco-animate img fadeInUp ftco-animated">
            <div className="row pb-5 pb-md-0">
              <div className="col-lg-8 mx-auto">
                <div className="heading-section mb-5">
                  <span className="subheading text-[#e52b34] font-medium">Legal & Safety Standards</span>
                  <h2 className="mb-3 text-3xl font-bold text-gray-800">
                    Food Safety Compliance
                  </h2>
                  <p className="text-gray-600">
                    Meal 24x7 ensures all partner restaurants comply with mandatory food safety regulations 
                    and legal requirements as per Indian food safety laws.
                  </p>
                </div>

                <div className="content text-gray-700 space-y-6">
                  
                  {/* FSSAI Compliance */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      1. FSSAI License Compliance
                    </h3>
                    <p className="mb-4">
                      All restaurants must possess a valid Food Safety and Standards Authority of India (FSSAI) license:
                    </p>
                    <div className="bg-blue-50 p-4 rounded-lg mb-4">
                      <h4 className="font-medium text-blue-800 mb-2">License Requirements:</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Basic Registration: For businesses with turnover up to ₹12 lakhs</li>
                        <li>• State License: For businesses with turnover between ₹12 lakhs - ₹20 crores</li>
                        <li>• Central License: For businesses with turnover above ₹20 crores</li>
                        <li>• License number must be displayed prominently in the restaurant</li>
                        <li>• License must be renewed before expiry date</li>
                      </ul>
                    </div>
                    <p className="text-sm text-gray-600">
                      All FSSAI license numbers are verified and displayed on restaurant profiles on our platform.
                    </p>
                  </div>

                  {/* Food Safety Standards */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      2. Food Safety & Standards Regulations 2011
                    </h3>
                    <p className="mb-4">
                      Restaurants must comply with FSS Regulations covering food safety management systems:
                    </p>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <div className="bg-green-50 p-4 rounded-lg">
                          <h4 className="font-medium text-green-800 mb-2">Hygiene Requirements</h4>
                          <ul className="text-sm space-y-1">
                            <li>• Personal hygiene of food handlers</li>
                            <li>• Sanitary facilities and maintenance</li>
                            <li>• Water quality standards</li>
                            <li>• Waste disposal procedures</li>
                          </ul>
                        </div>
                      </div>
                      <div className="col-md-6 mb-3">
                        <div className="bg-orange-50 p-4 rounded-lg">
                          <h4 className="font-medium text-orange-800 mb-2">Food Handling Standards</h4>
                          <ul className="text-sm space-y-1">
                            <li>• Temperature control during storage</li>
                            <li>• Prevention of cross-contamination</li>
                            <li>• Food storage and preservation</li>
                            <li>• Labeling and packaging requirements</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Health Department Requirements */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      3. Health Department Clearance
                    </h3>
                    <p className="mb-4">
                      Restaurants must obtain health clearance from local municipal authorities:
                    </p>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <h4 className="font-medium text-yellow-800 mb-2">Mandatory Clearances:</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Health Trade License from Municipal Corporation</li>
                        <li>• Water quality testing certificate</li>
                        <li>• Medical fitness certificates for all food handlers</li>
                        <li>• Pest control treatment certificate</li>
                        <li>• Fire safety clearance certificate</li>
                      </ul>
                    </div>
                  </div>

                  {/* Food Adulteration Act */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      4. Prevention of Food Adulteration Act Compliance
                    </h3>
                    <p className="mb-4">
                      All food businesses must comply with PFA Act provisions:
                    </p>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <h4 className="font-medium text-red-800 mb-2">Prohibited Practices:</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Use of non-food grade colors, flavors, or preservatives</li>
                        <li>• Misbranding or false labeling of food items</li>
                        <li>• Sale of contaminated or adulterated food</li>
                        <li>• Use of banned substances in food preparation</li>
                      </ul>
                    </div>
                  </div>

                  {/* Labeling & Packaging Compliance */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      5. Food Safety Standards (Packaging) Regulations 2018
                    </h3>
                    <p className="mb-4">
                      Packaging materials must meet food safety standards:
                    </p>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium mb-2">Compliance Requirements:</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Use of food-grade packaging materials only</li>
                        <li>• Proper labeling with ingredient list and allergen information</li>
                        <li>• Manufacturing and expiry date marking</li>
                        <li>• FSSAI logo and license number on packaging</li>
                        <li>• Nutritional information display (where applicable)</li>
                      </ul>
                    </div>
                  </div>

                  {/* Record Keeping */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      6. Record Keeping & Documentation
                    </h3>
                    <p className="mb-4">
                      Restaurants must maintain proper documentation as per FSS Act:
                    </p>
                    <div className="bg-indigo-50 p-4 rounded-lg">
                      <h4 className="font-medium text-indigo-800 mb-2">Mandatory Records:</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Purchase records of raw materials with supplier details</li>
                        <li>• Daily temperature logs for refrigeration units</li>
                        <li>• Cleaning and sanitization schedules</li>
                        <li>• Staff training and health check records</li>
                        <li>• Water quality testing reports</li>
                        <li>• Pest control treatment records</li>
                      </ul>
                    </div>
                  </div>

                  {/* Penalties & Legal Action */}
                  <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-red-500">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      7. Non-Compliance Penalties
                    </h3>
                    <p className="mb-4">
                      Legal consequences for non-compliance with food safety regulations:
                    </p>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <h4 className="font-medium text-red-800 mb-2">Penalties under FSS Act 2006:</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Fine up to ₹5 lakhs for general violations</li>
                        <li>• Imprisonment up to 6 months for serious violations</li>
                        <li>• License suspension or cancellation</li>
                        <li>• Immediate closure of non-compliant establishments</li>
                        <li>• Publication of violator's name in newspapers</li>
                      </ul>
                    </div>
                    <p className="text-sm text-gray-600 mt-4">
                      Meal 24x7 immediately suspends any restaurant found in violation of food safety regulations 
                      and reports incidents to relevant authorities.
                    </p>
                  </div>

                  {/* Reporting Violations */}
                  <div className="bg-[#e52b34] text-white rounded-lg p-6">
                    <h3 className="text-xl font-bold mb-4">
                      Report Food Safety Violations
                    </h3>
                    <p className="mb-4">
                      If you suspect any restaurant is not complying with food
                      safety regulations, report it immediately:
                    </p>
                    <h4 className="font-medium">Email</h4>
                    <a
                      href="mailto:compliance@meal24x7.com"
                      className="text-white hover:underline text-lg font-semibold"
                    >
                      compliance@meal24x7.com
                    </a>
                    <p className="text-sm mt-4 opacity-90">
                      All reports are investigated within 24 hours and forwarded
                      to appropriate authorities if violations are confirmed.
                    </p>
                  </div>

                  {/* Legal Disclaimer */}
                  <div className="bg-gray-100 p-6 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-3">Legal Compliance Statement</h4>
                    <p className="text-sm text-gray-700">
                      This compliance framework is based on the Food Safety and Standards Act 2006, 
                      Food Safety and Standards Rules 2011, and associated regulations. All partner 
                      restaurants are contractually bound to maintain compliance with applicable food 
                      safety laws. Meal 24x7 reserves the right to terminate partnerships with 
                      non-compliant establishments without notice.
                    </p>
                    <p className="text-xs text-gray-600 mt-3">
                      Last updated: January 2025 | Reviewed in accordance with latest FSS regulations
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default FoodSafetyCompliance;