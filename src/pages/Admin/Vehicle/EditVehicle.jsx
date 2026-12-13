import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
    getVehicleById,
    updateVehicle,
} from "../../../api/BackendApi";
import Navbar from "../../../components/Navbar/Navbar";
import Sidebar from "../../../components/Sidebar/Sidebar";
import "./EditVehicle.css";

const getLocalDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatDateForInput = (date) => {
    if (!date) return "";
    return String(date).split("T")[0];
};

const getDateDifference = (fromDate, toDate) => {
    const start = new Date(`${fromDate}T00:00:00`);
    const end = new Date(`${toDate}T00:00:00`);

    return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
};

// Distinct seat names of a link, sorted by seat number: ["S1-A4", "S2-B5", "S3-B8"]
const getSeatNames = (seats) =>
    [...new Set((seats || []).map((s) => s.seat_name).filter(Boolean))].sort(
        (a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10)
    );

const emptyRental = () => ({
    rental_type: "",
    from_location: "",
    to_location: "",
    price: "",
    available_from: "",
    available_to: "",
});

const emptyRoute = () => ({
    from_location: "",
    to_location: "",
    start_time: "",
    end_time: "",
    seat_price: "",
    seat_names: [],
    from_date: getLocalDate(),
    to_date: getLocalDate(),
});

const EditVehicle = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const imageInputRef = useRef(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        vehicle_type: "",
        class: "",
        facilities: "",
        fuel_type: "",
        capacity: "",
        bags_per_person: "",
        max_luggage_kg: "",
        display_order: "0",
        description: "",
    });

    const [existingLinks, setExistingLinks] = useState([]);
    const [removedLinkIds, setRemovedLinkIds] = useState([]);

    const [rentals, setRentals] = useState([]);
    const [routes, setRoutes] = useState([]);

    const [existingImages, setExistingImages] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [newImagePreviews, setNewImagePreviews] = useState([]);

    useEffect(() => {
        fetchVehicle();
    }, [id]);

    useEffect(() => {
        return () => {
            newImagePreviews.forEach((preview) => {
                URL.revokeObjectURL(preview);
            });
        };
    }, [newImagePreviews]);

    const fetchVehicle = async () => {
        try {
            setLoading(true);

            const response = await getVehicleById(id);

            if (!response.data?.status || !response.data?.data) {
                await Swal.fire({
                    icon: "error",
                    title: "Vehicle Not Found",
                    text: "The requested vehicle could not be found.",
                    confirmButtonColor: "#351255",
                });

                navigate("/vehicles");
                return;
            }

            const vehicle = response.data.data;

            setFormData({
                name: vehicle.name || "",
                vehicle_type: vehicle.vehicle_type || "",
                class: vehicle.class || "",
                facilities: vehicle.facilities || "",
                fuel_type: vehicle.fuel_type || "",
                capacity: vehicle.capacity ?? "",
                bags_per_person: vehicle.bags_per_person ?? "",
                max_luggage_kg: vehicle.max_luggage_kg ?? "",
                display_order: vehicle.display_order ?? "0",
                description: vehicle.description || "",
            });

            setExistingLinks(
                Array.isArray(vehicle.rental_route_vehicles)
                    ? vehicle.rental_route_vehicles
                    : []
            );

            setRemovedLinkIds([]);
            setRentals([]);
            setRoutes([]);

            setExistingImages(
                Array.isArray(vehicle.images) ? vehicle.images : []
            );

        } catch (error) {
            console.error("Vehicle fetch error:", error);

            await Swal.fire({
                icon: "error",
                title: "Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to load vehicle.",
                confirmButtonColor: "#351255",
            });

            navigate("/vehicles");

        } finally {
            setLoading(false);
        }
    };

    // VEHICLE INPUT CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // REMOVE EXISTING LINK
    const handleRemoveExistingLink = (linkId) => {
        if (linkId == null) return;

        setRemovedLinkIds((prev) =>
            prev.includes(linkId) ? prev : [...prev, linkId]
        );
    };

    // ADD RENTALS
    const handleAddRental = () => {
        setRentals((prev) => [...prev, emptyRental()]);
    };

    const handleRentalChange = (index, field, value) => {
        setRentals((prev) =>
            prev.map((rental, rentalIndex) =>
                rentalIndex === index
                    ? { ...rental, [field]: value }
                    : rental
            )
        );
    };

    const handleRemoveRental = (index) => {
        setRentals((prev) =>
            prev.filter((_, rentalIndex) => rentalIndex !== index)
        );
    };

    // ADD ROUTES
    const handleAddRoute = () => {
        setRoutes((prev) => [...prev, emptyRoute()]);
    };

    const handleRouteChange = (index, field, value) => {
        setRoutes((prev) =>
            prev.map((route, routeIndex) =>
                routeIndex === index
                    ? { ...route, [field]: value }
                    : route
            )
        );
    };

    // One seat name at a time (seatIndex 0 = seat S1, 1 = S2, ...)
    const handleSeatNameChange = (routeIndex, seatIndex, value) => {
        setRoutes((prev) =>
            prev.map((route, i) => {
                if (i !== routeIndex) return route;

                const seatNames = [...(route.seat_names || [])];
                seatNames[seatIndex] = value;

                return { ...route, seat_names: seatNames };
            })
        );
    };

    const handleRemoveRoute = (index) => {
        setRoutes((prev) =>
            prev.filter((_, routeIndex) => routeIndex !== index)
        );
    };

    // IMAGE SELECTION
    const handleImageChange = (e) => {
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        for (const file of files) {
            if (!allowedTypes.includes(file.type)) {
                Swal.fire({
                    icon: "warning",
                    title: "Invalid Image",
                    text: `"${file.name}" is not supported. Only JPG, JPEG, PNG and WEBP images are allowed.`,
                    confirmButtonColor: "#351255",
                });

                e.target.value = "";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                Swal.fire({
                    icon: "warning",
                    title: "Image Too Large",
                    text: `"${file.name}" exceeds the maximum image size of 5 MB.`,
                    confirmButtonColor: "#351255",
                });

                e.target.value = "";
                return;
            }
        }

        setNewImages((prev) => [...prev, ...files]);

        const previews = files.map((file) =>
            URL.createObjectURL(file)
        );

        setNewImagePreviews((prev) => [...prev, ...previews]);

        e.target.value = "";
    };

    const handleRemoveNewImage = (index) => {
        const preview = newImagePreviews[index];

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setNewImages((prev) =>
            prev.filter((_, imageIndex) => imageIndex !== index)
        );

        setNewImagePreviews((prev) =>
            prev.filter((_, imageIndex) => imageIndex !== index)
        );
    };

    // VALIDATION
    const validateForm = () => {
        if (!formData.name.trim()) {
            return "Vehicle name is required.";
        }

        if (
            Number(formData.capacity) < 1 ||
            !Number.isInteger(Number(formData.capacity))
        ) {
            return "Capacity must be a whole number of at least 1.";
        }

        if (
            formData.bags_per_person !== "" &&
            (
                !Number.isInteger(Number(formData.bags_per_person)) ||
                Number(formData.bags_per_person) < 0
            )
        ) {
            return "Bags per person must be a whole number greater than or equal to 0.";
        }

        if (
            formData.max_luggage_kg !== "" &&
            (
                !Number.isFinite(Number(formData.max_luggage_kg)) ||
                Number(formData.max_luggage_kg) < 0
            )
        ) {
            return "Maximum luggage must be greater than or equal to 0.";
        }

        if (
            formData.display_order !== "" &&
            (
                !Number.isInteger(Number(formData.display_order)) ||
                Number(formData.display_order) < 0
            )
        ) {
            return "Display order must be a whole number greater than or equal to 0.";
        }

        // VALIDATE RENTALS
        for (const [index, rental] of rentals.entries()) {
            if (!rental.rental_type) {
                return `Please select a rental type for rental ${index + 1}.`;
            }

            // Locations are not used for Private rentals
            if (rental.rental_type !== "PRIVATE") {
                if (!rental.from_location.trim()) {
                    return `From location is required for rental ${index + 1}.`;
                }

                if (!rental.to_location.trim()) {
                    return `To location is required for rental ${index + 1}.`;
                }
            }

            if (
                rental.price === "" ||
                !Number.isFinite(Number(rental.price)) ||
                Number(rental.price) < 0
            ) {
                return `Please enter a valid price for rental ${index + 1}.`;
            }

            // Rental availability dates are optional, but must be in order
            if (
                rental.available_from &&
                rental.available_to &&
                rental.available_to < rental.available_from
            ) {
                return `Available To date cannot be before Available From date for rental ${index + 1}.`;
            }
        }

        // VALIDATE ROUTES
        for (const [index, route] of routes.entries()) {
            if (!route.from_location.trim()) {
                return `From location is required for route ${index + 1}.`;
            }

            if (!route.to_location.trim()) {
                return `To location is required for route ${index + 1}.`;
            }

            if (!route.start_time || !route.end_time) {
                return `Start time and end time are required for route ${index + 1}.`;
            }

            if (
                route.seat_price === "" ||
                !Number.isFinite(Number(route.seat_price)) ||
                Number(route.seat_price) < 0
            ) {
                return `Please enter a valid seat price for route ${index + 1}.`;
            }

            // Seat names: optional, but all or none, and unique
            const capacity = Number(formData.capacity);
            const seatNames = Array.from({ length: capacity }, (_, k) =>
                (route.seat_names?.[k] ?? "").trim()
            );
            const filledCount = seatNames.filter(Boolean).length;

            if (filledCount > 0) {
                if (filledCount < capacity) {
                    return `Enter all ${capacity} seat names for route ${index + 1}, or leave them all empty.`;
                }

                if (
                    new Set(seatNames.map((n) => n.toLowerCase())).size !==
                    capacity
                ) {
                    return `Seat names must be unique for route ${index + 1}.`;
                }
            }

            if (!route.from_date || !route.to_date) {
                return `From date and To date are required for route ${index + 1}.`;
            }

            if (route.from_date < getLocalDate()) {
                return `Route ${index + 1} cannot start before today.`;
            }

            if (route.to_date < route.from_date) {
                return `To date cannot be before From date for route ${index + 1}.`;
            }

            if (getDateDifference(route.from_date, route.to_date) > 90) {
                return `Route ${index + 1} can generate seats for a maximum of 90 days.`;
            }
        }

        return null;
    };

    // SUBMIT FORM
    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            Swal.fire({
                icon: "warning",
                title: "Check Form",
                text: validationError,
                confirmButtonColor: "#351255",
            });

            return;
        }

        const data = new FormData();

        // VEHICLE INFORMATION
        data.append("name", formData.name.trim());
        data.append("capacity", formData.capacity);
        data.append("vehicle_type", formData.vehicle_type.trim());
        data.append("class", formData.class.trim());
        data.append("facilities", formData.facilities.trim());
        data.append("fuel_type", formData.fuel_type);
        data.append("display_order", formData.display_order || "0");

        if (formData.bags_per_person !== "") {
            data.append("bags_per_person", formData.bags_per_person);
        }

        if (formData.max_luggage_kg !== "") {
            data.append("max_luggage_kg", formData.max_luggage_kg);
        }

        if (formData.description.trim()) {
            data.append("description", formData.description.trim());
        }

        // REMOVE EXISTING LINKS
        removedLinkIds.forEach((linkId) => {
            data.append("remove_link_ids[]", linkId);
        });

        // ADD RENTALS
        rentals.forEach((rental, index) => {
            data.append(
                `rentals[${index}][rental_type]`,
                rental.rental_type
            );

            // Locations are not sent for Private rentals
            if (rental.rental_type !== "PRIVATE") {
                data.append(
                    `rentals[${index}][from_location]`,
                    rental.from_location.trim()
                );

                data.append(
                    `rentals[${index}][to_location]`,
                    rental.to_location.trim()
                );
            }

            data.append(
                `rentals[${index}][price]`,
                rental.price
            );

            if (rental.available_from) {
                data.append(
                    `rentals[${index}][available_from]`,
                    rental.available_from
                );
            }

            if (rental.available_to) {
                data.append(
                    `rentals[${index}][available_to]`,
                    rental.available_to
                );
            }
        });

        // ADD ROUTES
        routes.forEach((route, index) => {
            data.append(
                `routes[${index}][from_location]`,
                route.from_location.trim()
            );

            data.append(
                `routes[${index}][to_location]`,
                route.to_location.trim()
            );

            data.append(
                `routes[${index}][start_time]`,
                route.start_time
            );

            data.append(
                `routes[${index}][end_time]`,
                route.end_time
            );

            data.append(
                `routes[${index}][seat_price]`,
                route.seat_price
            );

            // Seat names: one per seat, sent only when all are filled
            const capacity = Number(formData.capacity);
            const seatNames = Array.from({ length: capacity }, (_, k) =>
                (route.seat_names?.[k] ?? "").trim()
            );

            if (seatNames.every(Boolean)) {
                seatNames.forEach((name, k) => {
                    data.append(`routes[${index}][seat_names][${k}]`, name);
                });
            }

            data.append(
                `routes[${index}][from_date]`,
                route.from_date
            );

            data.append(
                `routes[${index}][to_date]`,
                route.to_date
            );
        });

        // ADD IMAGES
        newImages.forEach((image) => {
            data.append("images[]", image);
        });

        try {
            setSaving(true);

            const response = await updateVehicle(id, data);

            if (response.data?.status) {
                await Swal.fire({
                    icon: "success",
                    title: "Vehicle Updated",
                    text:
                        response.data?.message ||
                        "Vehicle updated successfully.",
                    confirmButtonColor: "#351255",
                });

                navigate("/vehicles");
            }

        } catch (error) {
            console.error("Vehicle update error:", error);

            let errorMessage =
                error.response?.data?.message ||
                "Unable to update vehicle.";

            const validationErrors = error.response?.data?.errors;

            if (validationErrors) {
                const firstError = Object.values(validationErrors)[0];

                if (Array.isArray(firstError)) {
                    errorMessage = firstError[0];
                }
            }

            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text: errorMessage,
                confirmButtonColor: "#351255",
            });

        } finally {
            setSaving(false);
        }
    };

    // LOADING
    if (loading) {
        return (
            <div className="dashboard-layout">
                <Sidebar />

                <div className="dashboard-main">
                    <Navbar />

                    <main className="dashboard-content">
                        <div className="edit-vehicle-loading">
                            <div className="edit-vehicle-loader"></div>
                            <p>Loading vehicle...</p>
                        </div>
                    </main>
                </div>
            </div>
        );
    }

    // PAGE
    return (
        <div className="dashboard-layout">
            <Sidebar />

            <div className="dashboard-main">
                <Navbar />

                <main className="dashboard-content">
                    <div className="edit-vehicle-page">

                        {/* HEADER */}
                        <div className="edit-vehicle-header">
                            <div>
                                <h1>Edit Vehicle</h1>
                                <p>
                                    Update vehicle information, rentals,
                                    routes and images.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="edit-vehicle-back-button"
                                onClick={() => navigate("/vehicles")}
                                disabled={saving}
                            >
                                Back to Vehicles
                            </button>
                        </div>

                        <form
                            className="edit-vehicle-form"
                            onSubmit={handleSubmit}
                        >

                            {/* VEHICLE INFORMATION */}
                            <div className="edit-vehicle-card">
                                <div className="edit-vehicle-card-header">
                                    <h2>Vehicle Information</h2>
                                    <p>Update the basic details of the vehicle.</p>
                                </div>

                                <div className="edit-vehicle-card-body">
                                    <div className="edit-vehicle-grid">

                                        <div className="edit-vehicle-group">
                                            <label>
                                                Vehicle Name <span className="required">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="e.g. Toyota Land Cruiser"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="edit-vehicle-group">
                                            <label>Vehicle Type</label>
                                            <input
                                                type="text"
                                                name="vehicle_type"
                                                value={formData.vehicle_type}
                                                onChange={handleChange}
                                                placeholder="e.g. 4WD SUV"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="edit-vehicle-group">
                                            <label>Class</label>
                                            <input
                                                type="text"
                                                name="class"
                                                value={formData.class}
                                                onChange={handleChange}
                                                placeholder="e.g. Economy, VIP, Deluxe"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="edit-vehicle-group">
                                            <label>Facilities</label>
                                            <input
                                                type="text"
                                                name="facilities"
                                                value={formData.facilities}
                                                onChange={handleChange}
                                                placeholder="e.g. AC, WiFi, Charging Port"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="edit-vehicle-group">
                                            <label>Fuel Type</label>
                                            <select
                                                name="fuel_type"
                                                value={formData.fuel_type}
                                                onChange={handleChange}
                                                disabled={saving}
                                            >
                                                <option value="">Select Fuel Type</option>
                                                <option value="PETROL">Petrol</option>
                                                <option value="DIESEL">Diesel</option>
                                                <option value="ELECTRIC">Electric</option>
                                                <option value="HYBRID">Hybrid</option>
                                                <option value="CNG">CNG</option>
                                            </select>
                                        </div>

                                        <div className="edit-vehicle-group">
                                            <label>
                                                Total Seats <span className="required">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                name="capacity"
                                                min="1"
                                                step="1"
                                                value={formData.capacity}
                                                onChange={handleChange}
                                                placeholder="e.g. 10"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="edit-vehicle-group">
                                            <label>Display Order</label>
                                            <input
                                                type="number"
                                                name="display_order"
                                                min="0"
                                                step="1"
                                                value={formData.display_order}
                                                onChange={handleChange}
                                                placeholder="0"
                                                disabled={saving}
                                            />
                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* EXISTING RENTALS AND ROUTES */}
                            <div className="edit-vehicle-card">
                                <div className="edit-vehicle-card-header">
                                    <h2>Existing Rentals & Routes</h2>
                                    <p>
                                        Currently linked rentals and routes.
                                        Remove any link you no longer need.
                                    </p>
                                </div>

                                <div className="edit-vehicle-card-body">

                                    {existingLinks.filter(
                                        (link) => !removedLinkIds.includes(link.id)
                                    ).length === 0 ? (
                                        <p className="edit-vehicle-empty">
                                            No existing rentals or routes.
                                        </p>
                                    ) : (
                                        <div className="edit-vehicle-existing-links">

                                            {existingLinks.map((link) => {
                                                if (removedLinkIds.includes(link.id)) {
                                                    return null;
                                                }

                                                const rental = link.rental;
                                                const route = link.route;

                                                if (!rental && !route) return null;

                                                // Seat price is stored in seats, not in route
                                                const seatPrice =
                                                    link.seats?.[0]?.price ?? "";

                                                // Seat names stored on this link's seats
                                                const seatNames = getSeatNames(link.seats);

                                                return (
                                                    <div
                                                        className="edit-vehicle-route-card"
                                                        key={link.id}
                                                    >
                                                        <div className="edit-vehicle-route-card-top">
                                                            <span className="edit-vehicle-route-number">
                                                                {rental
                                                                    ? "Existing Rental"
                                                                    : "Existing Route"}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                className="edit-vehicle-remove-route"
                                                                onClick={() =>
                                                                    handleRemoveExistingLink(link.id)
                                                                }
                                                                disabled={saving}
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>

                                                        <div className="edit-vehicle-route-row">

                                                            {rental?.rental_type !== "PRIVATE" && (
                                                                <>
                                                                    <div className="edit-vehicle-group">
                                                                        <label>From Location</label>
                                                                        <input
                                                                            type="text"
                                                                            value={
                                                                                rental?.from_location ||
                                                                                route?.from_location ||
                                                                                ""
                                                                            }
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    <div className="edit-vehicle-group">
                                                                        <label>To Location</label>
                                                                        <input
                                                                            type="text"
                                                                            value={
                                                                                rental?.to_location ||
                                                                                route?.to_location ||
                                                                                ""
                                                                            }
                                                                            disabled
                                                                        />
                                                                    </div>
                                                                </>
                                                            )}

                                                            {rental && (
                                                                <>
                                                                    <div className="edit-vehicle-group">
                                                                        <label>Rental Type</label>
                                                                        <input
                                                                            type="text"
                                                                            value={rental.rental_type || ""}
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    <div className="edit-vehicle-group">
                                                                        <label>Price</label>
                                                                        <input
                                                                            type="text"
                                                                            value={rental.price ?? ""}
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    <div className="edit-vehicle-group">
                                                                        <label>Available From</label>
                                                                        <input
                                                                            type="date"
                                                                            value={formatDateForInput(rental.available_from)}
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    <div className="edit-vehicle-group">
                                                                        <label>Available To</label>
                                                                        <input
                                                                            type="date"
                                                                            value={formatDateForInput(rental.available_to)}
                                                                            disabled
                                                                        />
                                                                    </div>
                                                                </>
                                                            )}

                                                            {route && (
                                                                <>
                                                                    <div className="edit-vehicle-group">
                                                                        <label>Start Time</label>
                                                                        <input
                                                                            type="text"
                                                                            value={route.start_time || ""}
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    <div className="edit-vehicle-group">
                                                                        <label>End Time</label>
                                                                        <input
                                                                            type="text"
                                                                            value={route.end_time || ""}
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    <div className="edit-vehicle-group">
                                                                        <label>Seat Price</label>
                                                                        <input
                                                                            type="text"
                                                                            value={seatPrice}
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    <div className="edit-vehicle-group">
                                                                        <label>Available From</label>
                                                                        <input
                                                                            type="date"
                                                                            value={formatDateForInput(route.available_from)}
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    <div className="edit-vehicle-group">
                                                                        <label>Available To</label>
                                                                        <input
                                                                            type="date"
                                                                            value={formatDateForInput(route.available_to)}
                                                                            disabled
                                                                        />
                                                                    </div>

                                                                    {/* Seat Names */}
                                                                    <div className="edit-vehicle-group edit-vehicle-seat-names">
                                                                        <label>Seat Names</label>
                                                                        <input
                                                                            type="text"
                                                                            value={seatNames.join(", ")}
                                                                            placeholder="-"
                                                                            disabled
                                                                        />
                                                                    </div>
                                                                </>
                                                            )}

                                                        </div>
                                                    </div>
                                                );
                                            })}

                                        </div>
                                    )}

                                    {removedLinkIds.length > 0 && (
                                        <p className="edit-vehicle-removal-note">
                                            {removedLinkIds.length} existing link(s) marked for removal.
                                            Changes will be applied when you update the vehicle.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* ADD RENTALS */}
                            <div className="edit-vehicle-card">
                                <div className="edit-vehicle-card-header">
                                    <h2>Add Rentals</h2>
                                    <p>Add new rental options to this vehicle.</p>
                                </div>

                                <div className="edit-vehicle-card-body">

                                    <div className="edit-vehicle-section-top">
                                        <label className="edit-vehicle-section-label">
                                            New Rental Options
                                        </label>

                                        <button
                                            type="button"
                                            className="edit-vehicle-add-route"
                                            onClick={handleAddRental}
                                            disabled={saving}
                                        >
                                            + Add Rental
                                        </button>
                                    </div>

                                    {rentals.length === 0 && (
                                        <p className="edit-vehicle-empty">
                                            No new rentals added. Click Add Rental to create one.
                                        </p>
                                    )}

                                    {rentals.map((rental, index) => (
                                        <div
                                            className="edit-vehicle-route-card"
                                            key={index}
                                        >
                                            <div className="edit-vehicle-route-card-top">
                                                <span className="edit-vehicle-route-number">
                                                    New Rental {index + 1}
                                                </span>

                                                <button
                                                    type="button"
                                                    className="edit-vehicle-remove-route"
                                                    onClick={() => handleRemoveRental(index)}
                                                    disabled={saving}
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                            <div className="edit-vehicle-route-row">

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        Rental Type <span className="required">*</span>
                                                    </label>

                                                    <select
                                                        value={rental.rental_type}
                                                        onChange={(e) =>
                                                            handleRentalChange(index, "rental_type", e.target.value)
                                                        }
                                                        disabled={saving}
                                                    >
                                                        <option value="">Select Rental Type</option>
                                                        <option value="ONE_WAY">One Way</option>
                                                        <option value="TWO_WAY">Two Way</option>
                                                        <option value="PRIVATE">Private</option>
                                                    </select>
                                                </div>

                                                {rental.rental_type !== "PRIVATE" && (
                                                    <>
                                                        <div className="edit-vehicle-group">
                                                            <label>
                                                                From Location <span className="required">*</span>
                                                            </label>

                                                            <input
                                                                type="text"
                                                                value={rental.from_location}
                                                                onChange={(e) =>
                                                                    handleRentalChange(index, "from_location", e.target.value)
                                                                }
                                                                placeholder="e.g. Kathmandu"
                                                                disabled={saving}
                                                            />
                                                        </div>

                                                        <div className="edit-vehicle-group">
                                                            <label>
                                                                To Location <span className="required">*</span>
                                                            </label>

                                                            <input
                                                                type="text"
                                                                value={rental.to_location}
                                                                onChange={(e) =>
                                                                    handleRentalChange(index, "to_location", e.target.value)
                                                                }
                                                                placeholder="e.g. Pokhara"
                                                                disabled={saving}
                                                            />
                                                        </div>
                                                    </>
                                                )}

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        Price <span className="required">*</span>
                                                    </label>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={rental.price}
                                                        onChange={(e) =>
                                                            handleRentalChange(index, "price", e.target.value)
                                                        }
                                                        placeholder="e.g. 5000"
                                                        disabled={saving}
                                                    />
                                                </div>

                                                <div className="edit-vehicle-group">
                                                    <label>Available From</label>

                                                    <input
                                                        type="date"
                                                        value={rental.available_from}
                                                        onChange={(e) =>
                                                            handleRentalChange(index, "available_from", e.target.value)
                                                        }
                                                        disabled={saving}
                                                    />
                                                </div>

                                                <div className="edit-vehicle-group">
                                                    <label>Available To</label>

                                                    <input
                                                        type="date"
                                                        min={rental.available_from || undefined}
                                                        value={rental.available_to}
                                                        onChange={(e) =>
                                                            handleRentalChange(index, "available_to", e.target.value)
                                                        }
                                                        disabled={saving}
                                                    />
                                                </div>

                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* ADD ROUTES */}
                            <div className="edit-vehicle-card">
                                <div className="edit-vehicle-card-header">
                                    <h2>Add Routes</h2>
                                    <p>
                                        Add new scheduled routes and generate seats
                                        for the selected date range.
                                    </p>
                                </div>

                                <div className="edit-vehicle-card-body">

                                    <div className="edit-vehicle-section-top">
                                        <label className="edit-vehicle-section-label">
                                            New Routes
                                        </label>

                                        <button
                                            type="button"
                                            className="edit-vehicle-add-route"
                                            onClick={handleAddRoute}
                                            disabled={saving}
                                        >
                                            + Add Route
                                        </button>
                                    </div>

                                    {routes.length === 0 && (
                                        <p className="edit-vehicle-empty">
                                            No new routes added. Click Add Route to create one.
                                        </p>
                                    )}

                                    {routes.map((route, index) => (
                                        <div
                                            className="edit-vehicle-route-card"
                                            key={index}
                                        >
                                            <div className="edit-vehicle-route-card-top">
                                                <span className="edit-vehicle-route-number">
                                                    New Route {index + 1}
                                                </span>

                                                <button
                                                    type="button"
                                                    className="edit-vehicle-remove-route"
                                                    onClick={() => handleRemoveRoute(index)}
                                                    disabled={saving}
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                            <div className="edit-vehicle-route-row">

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        From Location <span className="required">*</span>
                                                    </label>

                                                    <input
                                                        type="text"
                                                        value={route.from_location}
                                                        onChange={(e) =>
                                                            handleRouteChange(index, "from_location", e.target.value)
                                                        }
                                                        placeholder="e.g. Kathmandu"
                                                        disabled={saving}
                                                    />
                                                </div>

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        To Location <span className="required">*</span>
                                                    </label>

                                                    <input
                                                        type="text"
                                                        value={route.to_location}
                                                        onChange={(e) =>
                                                            handleRouteChange(index, "to_location", e.target.value)
                                                        }
                                                        placeholder="e.g. Pokhara"
                                                        disabled={saving}
                                                    />
                                                </div>

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        Start Time <span className="required">*</span>
                                                    </label>

                                                    <input
                                                        type="time"
                                                        value={route.start_time}
                                                        onChange={(e) =>
                                                            handleRouteChange(index, "start_time", e.target.value)
                                                        }
                                                        disabled={saving}
                                                    />
                                                </div>

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        End Time <span className="required">*</span>
                                                    </label>

                                                    <input
                                                        type="time"
                                                        value={route.end_time}
                                                        onChange={(e) =>
                                                            handleRouteChange(index, "end_time", e.target.value)
                                                        }
                                                        disabled={saving}
                                                    />
                                                </div>

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        Seat Price <span className="required">*</span>
                                                    </label>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={route.seat_price}
                                                        onChange={(e) =>
                                                            handleRouteChange(index, "seat_price", e.target.value)
                                                        }
                                                        placeholder="e.g. 1200"
                                                        disabled={saving}
                                                    />
                                                </div>

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        From Date <span className="required">*</span>
                                                    </label>

                                                    <input
                                                        type="date"
                                                        min={getLocalDate()}
                                                        value={route.from_date}
                                                        onChange={(e) =>
                                                            handleRouteChange(index, "from_date", e.target.value)
                                                        }
                                                        disabled={saving}
                                                    />
                                                </div>

                                                <div className="edit-vehicle-group">
                                                    <label>
                                                        To Date <span className="required">*</span>
                                                    </label>

                                                    <input
                                                        type="date"
                                                        min={route.from_date || getLocalDate()}
                                                        value={route.to_date}
                                                        onChange={(e) =>
                                                            handleRouteChange(index, "to_date", e.target.value)
                                                        }
                                                        disabled={saving}
                                                    />
                                                </div>

                                                {/* Seat Names: one per seat */}
                                                <div className="edit-vehicle-group edit-vehicle-seat-names">
                                                    <label>Seat Names</label>

                                                    {Number(formData.capacity) >= 1 ? (
                                                        <div className="edit-vehicle-seat-names-grid">
                                                            {Array.from(
                                                                { length: Number(formData.capacity) },
                                                                (_, k) => (
                                                                    <div
                                                                        className="edit-vehicle-seat-name-item"
                                                                        key={k}
                                                                    >
                                                                        <span>S{k + 1}-</span>
                                                                        <input
                                                                            type="text"
                                                                            value={route.seat_names?.[k] ?? ""}
                                                                            onChange={(e) =>
                                                                                handleSeatNameChange(
                                                                                    index,
                                                                                    k,
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                            placeholder="e.g. A4"
                                                                            maxLength={50}
                                                                            disabled={saving}
                                                                        />
                                                                    </div>
                                                                )
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <small>Enter the vehicle capacity first.</small>
                                                    )}

                                                    <small>
                                                        Optional. Fill all seats or leave them all empty.
                                                    </small>
                                                </div>

                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* LUGGAGE INFORMATION */}
                            <div className="edit-vehicle-card">
                                <div className="edit-vehicle-card-header">
                                    <h2>Luggage Information</h2>
                                    <p>Update baggage and luggage allowance.</p>
                                </div>

                                <div className="edit-vehicle-card-body">
                                    <div className="edit-vehicle-grid">

                                        <div className="edit-vehicle-group">
                                            <label>Bags Per Person</label>
                                            <input
                                                type="number"
                                                name="bags_per_person"
                                                min="0"
                                                step="1"
                                                value={formData.bags_per_person}
                                                onChange={handleChange}
                                                placeholder="e.g. 1"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="edit-vehicle-group">
                                            <label>Maximum Luggage (kg)</label>
                                            <input
                                                type="number"
                                                name="max_luggage_kg"
                                                min="0"
                                                step="0.01"
                                                value={formData.max_luggage_kg}
                                                onChange={handleChange}
                                                placeholder="e.g. 20"
                                                disabled={saving}
                                            />
                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* VEHICLE IMAGES */}
                            <div className="edit-vehicle-card">
                                <div className="edit-vehicle-card-header">
                                    <h2>Vehicle Images</h2>
                                    <p>
                                        View current images or add additional images.
                                    </p>
                                </div>

                                <div className="edit-vehicle-card-body">
                                    <div className="edit-vehicle-image-section">

                                        <div className="edit-vehicle-image-toolbar">
                                            <div>
                                                <label className="edit-vehicle-section-label">
                                                    Vehicle Images
                                                </label>
                                                <p>
                                                    JPG, JPEG, PNG or WEBP.
                                                    Maximum 5 MB per image.
                                                </p>
                                            </div>

                                            <input
                                                ref={imageInputRef}
                                                type="file"
                                                multiple
                                                accept=".jpg,.jpeg,.png,.webp"
                                                onChange={handleImageChange}
                                                disabled={saving}
                                                className="edit-vehicle-hidden-file"
                                            />

                                            <button
                                                type="button"
                                                className="edit-vehicle-add-image"
                                                onClick={() => imageInputRef.current?.click()}
                                                disabled={saving}
                                            >
                                                + Add Image
                                            </button>
                                        </div>

                                        {existingImages.length > 0 && (
                                            <div className="edit-vehicle-existing-images">
                                                <label className="edit-vehicle-section-label">
                                                    Current Images
                                                </label>

                                                <div className="edit-vehicle-images-preview-grid">
                                                    {existingImages.map((image, index) => {
                                                        const imageUrl =
                                                            image.image || image.image_url;

                                                        if (!imageUrl) return null;

                                                        return (
                                                            <div
                                                                className="edit-vehicle-image-tile"
                                                                key={image.id || index}
                                                            >
                                                                <img
                                                                    src={imageUrl}
                                                                    alt={`Vehicle ${index + 1}`}
                                                                />

                                                                <span className="edit-vehicle-image-caption">
                                                                    Existing image
                                                                </span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {newImagePreviews.length > 0 && (
                                            <div className="edit-vehicle-new-images">
                                                <label className="edit-vehicle-section-label">
                                                    New Images
                                                </label>

                                                <div className="edit-vehicle-images-preview-grid">
                                                    {newImagePreviews.map((preview, index) => (
                                                        <div
                                                            className="edit-vehicle-image-tile"
                                                            key={preview}
                                                        >
                                                            <img
                                                                src={preview}
                                                                alt={`New vehicle ${index + 1}`}
                                                            />

                                                            <button
                                                                type="button"
                                                                className="edit-vehicle-remove-image"
                                                                onClick={() => handleRemoveNewImage(index)}
                                                                disabled={saving}
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                    </div>
                                </div>
                            </div>

                            {/* DESCRIPTION */}
                            <div className="edit-vehicle-card">
                                <div className="edit-vehicle-card-header">
                                    <h2>Description</h2>
                                    <p>Update additional information about the vehicle.</p>
                                </div>

                                <div className="edit-vehicle-card-body">
                                    <div className="edit-vehicle-group">
                                        <label>Description</label>

                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            rows="7"
                                            placeholder="Enter vehicle description..."
                                            disabled={saving}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* ACTIONS */}
                            <div className="edit-vehicle-actions">
                                <button
                                    type="button"
                                    className="edit-vehicle-cancel"
                                    onClick={() => navigate("/vehicles")}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="edit-vehicle-submit"
                                    disabled={saving}
                                >
                                    {saving ? "Updating..." : "Update Vehicle"}
                                </button>
                            </div>

                        </form>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default EditVehicle;