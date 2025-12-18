import React, { useState } from "react";
import Breadcrumb from "../../Components/shared/BreadCrumb";
import AdminDashboardNavigation from "../../Components/admin/AdminDashboardNavigation";
import ComplaintsList from "../../Components/admin/ComplaintsList";
import CreateComplaint from "../../Components/admin/CreateComplaint";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectAuth } from "../../store/authSlice";

interface Complaint {
  cid: number;
  user_id: string;
  order_id?: string;
  email: string;
  subject?: string;
  message: string;
  status: string;
  mobile: string;
  name?: string;
  created_on?: string;
  updated_on?: string;
  isactive?: number;
}

const ComplaintsPage: React.FC = () => {
  const navigate = useNavigate();
  const { userRole } = useSelector(selectAuth);

  const [viewMode, setViewMode] = useState<"list" | "add" | "edit">(
    userRole === "user" ? "add" : "list"
  );
  const [editComplaint, setEditComplaint] = useState<Complaint | null>(null);

  const handleAdd = () => {
    setEditComplaint(null);
    setViewMode("add");
  };

  const handleEdit = (complaint: Complaint) => {
    setEditComplaint(complaint);
    setViewMode("edit");
  };

  const handleBackToList = () => {
    setEditComplaint(null);
    setViewMode("list");
  };

  return (
    <>
      <Breadcrumb
        title="Complaints"
        paths={[{ name: "Home", url: "/" }, { name: "Complaints" }]}
      />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div
            className={`flex gap-8 ${
              userRole === "admin" ? "flex-col lg:flex-row" : "justify-center"
            }`}
          >
            {userRole === "admin" && <AdminDashboardNavigation />}

            <main
              className={`bg-white rounded-2xl shadow-lg p-8 ${
                userRole === "admin" ? "w-full lg:w-3/4" : "w-full max-w-2xl"
              }`}
            >
              {/* Admin View - Switch between list and create/edit */}
              {userRole === "admin" && (
                <>
                  {viewMode === "list" && (
                    <ComplaintsList
                      onAddClick={handleAdd}
                      onEditClick={handleEdit}
                    />
                  )}
                  {(viewMode === "add" || viewMode === "edit") && (
                    <CreateComplaint
                      onBack={handleBackToList}
                      initialValues={editComplaint ?? undefined}
                      isEdit={viewMode === "edit"}
                    />
                  )}
                </>
              )}

              {/* User View - Always show create form */}
              {userRole === "user" && (
                <CreateComplaint
                  onBack={() => navigate("/")}
                  isEdit={false}
                />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default ComplaintsPage;