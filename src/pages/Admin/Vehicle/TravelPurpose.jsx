import React, { useEffect, useRef, useState } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";
import Swal from "sweetalert2";
import Sidebar from "../../../components/Sidebar/Sidebar";
import Navbar from "../../../components/Navbar/Navbar";
import Pagination from "../../../components/Pagination/Pagination";
import {
    getTravelPurposesCms,
    createTravelPurpose,
    updateTravelPurpose,
    changeTravelPurposeStatus,
    deleteTravelPurpose,
} from "../../../api/BackendApi";
import "./TravelPurpose.css";

const TravelPurpose = () => {
    const role = (localStorage.getItem("role") || "").toLowerCase().trim();
    const canManage = ["admin", "cms-admin"].includes(role);

    const [purposes, setPurposes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingStatusId, setUpdatingStatusId] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [name, setName] = useState("");
    const [status, setStatus] = useState("ACTIVE");

    const requestIdRef = useRef(0);

    /* =====================================================
       SEARCH DEBOUNCE
    ===================================================== */
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setCurrentPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    /* =====================================================
       FETCH
    ===================================================== */
    const fetchPurposes = async (page = currentPage) => {
        const requestId = ++requestIdRef.current;
        try {
            setLoading(true);
            const response = await getTravelPurposesCms(
                page,
                debouncedSearch,
                statusFilter
            );
            if (requestId !== requestIdRef.current) return;

            const result = response.data?.data;
            setPurposes(result?.data || []);
            setCurrentPage(result?.current_page || 1);
            setLastPage(result?.last_page || 1);
            setTotal(result?.total || 0);
        } catch (error) {
            if (requestId !== requestIdRef.current) return;
            console.error("Failed to fetch travel purposes:", error);
            setPurposes([]);
            Swal.fire({
                icon: "error",
                title: "Error",
                text:
                    error?.response?.data?.message ||
                    "Failed to load travel purposes.",
                confirmButtonColor: "#32134e",
            });
        } finally {
            if (requestId === requestIdRef.current) setLoading(false);
        }
    };

    useEffect(() => {
        fetchPurposes(currentPage);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage, debouncedSearch, statusFilter]);

    /* =====================================================
       MODAL
    ===================================================== */
    const resetForm = () => {
        setName("");
        setStatus("ACTIVE");
        setIsEditing(false);
        setEditingId(null);
    };

    const handleOpenCreate = () => {
        if (!canManage) return;
        resetForm();
        setShowModal(true);
    };

    const handleEdit = (purpose) => {
        if (!canManage) return;
        setName(purpose.name || "");
        setStatus(purpose.status || "ACTIVE");
        setEditingId(purpose.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        if (saving) return;
        setShowModal(false);
        resetForm();
    };

    /* =====================================================
       SAVE (CREATE / UPDATE)
    ===================================================== */
    const handleSave = async (event) => {
        event?.preventDefault();
        if (!canManage || saving) return;

        const trimmedName = name.trim();
        if (!trimmedName) {
            Swal.fire({
                icon: "warning",
                title: "Name Required",
                text: "Please enter a travel purpose name.",
                confirmButtonColor: "#32134e",
            });
            return;
        }

        const wasEditing = isEditing;

        try {
            setSaving(true);

            const response = wasEditing
                ? await updateTravelPurpose(editingId, { name: trimmedName })
                : await createTravelPurpose({ name: trimmedName, status });

            setShowModal(false);
            resetForm();

            Swal.fire({
                icon: "success",
                title: wasEditing ? "Purpose Updated" : "Purpose Created",
                text:
                    response?.data?.message ||
                    (wasEditing
                        ? "Travel purpose updated successfully."
                        : "Travel purpose created successfully."),
                timer: 1800,
                showConfirmButton: false,
            });

            // New items sort by name, so just reload the current page
            fetchPurposes(wasEditing ? currentPage : 1).catch(() => { });
            if (!wasEditing) setCurrentPage(1);
        } catch (error) {
            console.error("Failed to save travel purpose:", error);

            const validationErrors = error?.response?.data?.errors;
            const firstError = validationErrors
                ? Object.values(validationErrors)?.[0]?.[0]
                : null;

            Swal.fire({
                icon: "error",
                title: validationErrors
                    ? "Validation Failed"
                    : wasEditing
                        ? "Update Failed"
                        : "Save Failed",
                text:
                    firstError ||
                    error?.response?.data?.message ||
                    "Failed to save travel purpose.",
                confirmButtonColor: "#32134e",
            });
        } finally {
            setSaving(false);
        }
    };

    /* =====================================================
       CHANGE STATUS
    ===================================================== */
    const handleStatusChange = async (purpose) => {
        if (!canManage) return;

        const newStatus = purpose.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        const result = await Swal.fire({
            icon: "question",
            title: "Change Status?",
            text: `Are you sure you want to change "${purpose.name}" to ${newStatus}?`,
            showCancelButton: true,
            confirmButtonText: "Yes, Change",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#32134e",
        });
        if (!result.isConfirmed) return;

        try {
            setUpdatingStatusId(purpose.id);
            const response = await changeTravelPurposeStatus(purpose.id, {
                status: newStatus,
            });

            setPurposes((previous) =>
                previous.map((item) =>
                    item.id === purpose.id ? { ...item, status: newStatus } : item
                )
            );

            Swal.fire({
                icon: "success",
                title: "Status Updated",
                text:
                    response?.data?.message ||
                    `Status changed to ${newStatus}.`,
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Failed to change status:", error);
            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text:
                    error?.response?.data?.message ||
                    "Failed to change status.",
                confirmButtonColor: "#32134e",
            });
        } finally {
            setUpdatingStatusId(null);
        }
    };

    /* =====================================================
       DELETE
    ===================================================== */
    const handleDelete = async (purpose) => {
        if (!canManage) return;

        const result = await Swal.fire({
            icon: "warning",
            title: "Delete Travel Purpose?",
            text: `Are you sure you want to delete "${purpose.name}"?`,
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#dc2626",
        });
        if (!result.isConfirmed) return;

        try {
            const response = await deleteTravelPurpose(purpose.id);

            Swal.fire({
                icon: "success",
                title: "Deleted",
                text:
                    response?.data?.message ||
                    "Travel purpose deleted successfully.",
                timer: 1800,
                showConfirmButton: false,
            });

            if (purposes.length === 1 && currentPage > 1) {
                setCurrentPage((previous) => previous - 1);
            } else {
                fetchPurposes(currentPage).catch(() => { });
            }
        } catch (error) {
            console.error("Failed to delete travel purpose:", error);
            // Backend blocks deletion when a booking uses the purpose
            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text:
                    error?.response?.data?.message ||
                    "Failed to delete travel purpose.",
                confirmButtonColor: "#32134e",
            });
        }
    };

    const handlePageChange = (page) => {
        if (page < 1 || page > lastPage || page === currentPage) return;
        setCurrentPage(page);
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString();
    };

    /* =====================================================
       RENDER
    ===================================================== */
    return (
        <div className="dashboard-layout">
            <Sidebar />

            <div className="dashboard-main">
                <Navbar />

                <main className="dashboard-content">
                    {/* HEADER */}
                    <div className="travel-purpose-header">
                        <div>
                            <h1>Travel Purposes</h1>
                            <p>
                                Manage the travel purposes customers can choose
                                when booking a vehicle.
                            </p>
                        </div>

                        {canManage && (
                            <button
                                type="button"
                                className="travel-purpose-add-btn"
                                onClick={handleOpenCreate}
                            >
                                + Add Travel Purpose
                            </button>
                        )}
                    </div>

                    {/* TABLE CARD */}
                    <div className="travel-purpose-table-card">
                        <div className="travel-purpose-toolbar">
                            <div className="travel-purpose-count">
                                <h2>Purpose List</h2>
                                <p>
                                    {total} {total === 1 ? "purpose" : "purposes"}
                                </p>
                            </div>

                            <div className="travel-purpose-filters">
                                <div className="travel-purpose-search">
                                    <FaSearch className="travel-purpose-search-icon" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Search purposes..."
                                        aria-label="Search travel purposes"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            className="travel-purpose-search-clear"
                                            onClick={() => setSearch("")}
                                            aria-label="Clear search"
                                        >
                                            <FaTimes />
                                        </button>
                                    )}
                                </div>

                                <select
                                    className="travel-purpose-status-filter"
                                    value={statusFilter}
                                    onChange={(event) => {
                                        setStatusFilter(event.target.value);
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Filter by status"
                                >
                                    <option value="">All Status</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="travel-purpose-table-wrapper">
                            <table className="travel-purpose-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Name</th>
                                        <th>Status</th>
                                        <th>Created At</th>
                                        {canManage && <th>Actions</th>}
                                    </tr>
                                </thead>

                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td
                                                colSpan={canManage ? 5 : 4}
                                                className="travel-purpose-empty"
                                            >
                                                Loading travel purposes...
                                            </td>
                                        </tr>
                                    ) : purposes.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={canManage ? 5 : 4}
                                                className="travel-purpose-empty"
                                            >
                                                No travel purposes found.
                                            </td>
                                        </tr>
                                    ) : (
                                        purposes.map((purpose, index) => (
                                            <tr key={purpose.id}>
                                                <td>
                                                    {(currentPage - 1) * 10 +
                                                        index +
                                                        1}
                                                </td>
                                                <td>
                                                    <span className="travel-purpose-name">
                                                        {purpose.name}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className={`travel-purpose-status-btn ${purpose.status === "ACTIVE"
                                                                ? "active"
                                                                : "inactive"
                                                            }`}
                                                        onClick={() =>
                                                            handleStatusChange(purpose)
                                                        }
                                                        disabled={
                                                            !canManage ||
                                                            updatingStatusId ===
                                                            purpose.id
                                                        }
                                                    >
                                                        {updatingStatusId ===
                                                            purpose.id
                                                            ? "Updating..."
                                                            : purpose.status}
                                                    </button>
                                                </td>
                                                <td>{formatDate(purpose.created_at)}</td>
                                                {canManage && (
                                                    <td>
                                                        <div className="travel-purpose-actions">
                                                            <button
                                                                type="button"
                                                                className="travel-purpose-edit-btn"
                                                                onClick={() =>
                                                                    handleEdit(purpose)
                                                                }
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="travel-purpose-delete-btn"
                                                                onClick={() =>
                                                                    handleDelete(purpose)
                                                                }
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {!loading && lastPage > 1 && (
                            <div className="travel-purpose-pagination">
                                <Pagination
                                    page={currentPage}
                                    currentPage={currentPage}
                                    totalPages={lastPage}
                                    onPageChange={handlePageChange}
                                />
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* CREATE / EDIT MODAL */}
            {canManage && showModal && (
                <div
                    className="travel-purpose-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            handleCloseModal();
                        }
                    }}
                >
                    <form className="travel-purpose-modal" onSubmit={handleSave}>
                        <div className="travel-purpose-modal-header">
                            <div>
                                <h2>
                                    {isEditing
                                        ? "Edit Travel Purpose"
                                        : "Add Travel Purpose"}
                                </h2>
                                <p>
                                    {isEditing
                                        ? "Update the name of this travel purpose."
                                        : "Create a new purpose for vehicle bookings."}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="travel-purpose-modal-close"
                                onClick={handleCloseModal}
                                disabled={saving}
                            >
                                ×
                            </button>
                        </div>

                        <div className="travel-purpose-modal-body">
                            <div className="travel-purpose-form-group">
                                <label htmlFor="travel-purpose-name">
                                    Purpose Name *
                                </label>
                                <input
                                    id="travel-purpose-name"
                                    type="text"
                                    maxLength={100}
                                    placeholder="e.g. Sightseeing"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    autoFocus
                                />
                            </div>

                            {!isEditing && (
                                <div className="travel-purpose-form-group">
                                    <label htmlFor="travel-purpose-status">
                                        Status
                                    </label>
                                    <select
                                        id="travel-purpose-status"
                                        value={status}
                                        onChange={(event) =>
                                            setStatus(event.target.value)
                                        }
                                    >
                                        <option value="ACTIVE">ACTIVE</option>
                                        <option value="INACTIVE">INACTIVE</option>
                                    </select>
                                </div>
                            )}
                        </div>

                        <div className="travel-purpose-modal-footer">
                            <button
                                type="button"
                                className="travel-purpose-cancel-btn"
                                onClick={handleCloseModal}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="travel-purpose-save-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? isEditing
                                        ? "Updating..."
                                        : "Saving..."
                                    : isEditing
                                        ? "Update Purpose"
                                        : "Save Purpose"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default TravelPurpose;