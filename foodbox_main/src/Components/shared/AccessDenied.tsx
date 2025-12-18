const AccessDenied = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 mt">
    <div className="bg-white shadow-xl rounded-xl p-8 w-full max-w-md text-center">
      <div className="mb-6">
        <i className="fas fa-ban text-[#e52b34] text-6xl"></i>
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">Access Denied</h2>
      <p className="text-gray-600 mb-6">
        You do not have permission to access this page.
      </p>
      <button
        onClick={() => window.history.back()}
        className="inline-flex items-center justify-center gap-2 bg-[#e52b34] hover:bg-[#c7232b] text-white font-semibold px-6 py-3 rounded-lg shadow-md transition duration-300 ease-in-out"
      >
        <i className="fas fa-arrow-left"></i>
        Go Back
      </button>
    </div>
  </div>
);

export default AccessDenied;
