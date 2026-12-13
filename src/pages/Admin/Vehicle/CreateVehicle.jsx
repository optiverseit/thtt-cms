import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { createVehicle } from "../../../api/BackendApi";
import Navbar from "../../../components/Navbar/Navbar";
import Sidebar from "../../../components/Sidebar/Sidebar";
import "./CreateVehicle.css";

const CreateVehicle = () => {
    const navigate = useNavigate();
    const imageInputRef = useRef(null);

    const [saving, setSaving] = useState(false);
    const [imagePreviews, setImagePreviews] = useState([]);

    const today = new Date().toISOString().split("T")[0];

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
        rentals: [],
        routes: [],
        images: [],
    });

    // --------------------------------------------------
    // GENERAL INPUT CHANGE
    // --------------------------------------------------

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // --------------------------------------------------
    // RENTAL HANDLERS
    // --------------------------------------------------

    const handleAddRental = () => {
        setFormData((prev) => ({
            ...prev,
            rentals: [
                ...prev.rentals,
                {
                    rental_type: "ONE_WAY",
                    from_location: "",
                    to_location: "",
                    price: "",
                    available_from: "",
                    available_to: "",
                },
            ],
        }));
    };

    const handleRentalChange = (index, field, value) => {
        setFormData((prev) => ({
            ...prev,
            rentals: prev.rentals.map((rental, i) =>
                i === index
                    ? { ...rental, [field]: value }
                    : rental
            ),
        }));
    };

    const handleRemoveRental = (index) => {
        setFormData((prev) => ({
            ...prev,
            rentals: prev.rentals.filter((_, i) => i !== index),
        }));
    };

    // --------------------------------------------------
    // ROUTE HANDLERS
    // --------------------------------------------------

    const handleAddRoute = () => {
        setFormData((prev) => ({
            ...prev,
            routes: [
                ...prev.routes,
                {
                    from_location: "",
                    to_location: "",
                    start_time: "",
                    end_time: "",
                    seat_price: "",
                    seat_names: [],
                    from_date: "",
                    to_date: "",
                },
            ],
        }));
    };

    const handleRouteChange = (index, field, value) => {
        setFormData((prev) => ({
            ...prev,
            routes: prev.routes.map((route, i) =>
                i === index
                    ? { ...route, [field]: value }
                    : route
            ),
        }));
    };

    // One seat name at a time (seatIndex 0 = seat S1, 1 = S2, ...)
    const handleSeatNameChange = (routeIndex, seatIndex, value) => {
        setFormData((prev) => ({
            ...prev,
            routes: prev.routes.map((route, i) => {
                if (i !== routeIndex) return route;

                const seatNames = [...(route.seat_names || [])];
                seatNames[seatIndex] = value;

                return { ...route, seat_names: seatNames };
            }),
        }));
    };

    const handleRemoveRoute = (index) => {
        setFormData((prev) => ({
            ...prev,
            routes: prev.routes.filter((_, i) => i !== index),
        }));
    };

    // --------------------------------------------------
    // IMAGE HANDLERS
    // --------------------------------------------------

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files || []);

        if (!files.length) return;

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
                    text: `${file.name} is not supported. Use JPG, JPEG, PNG or WEBP.`,
                    confirmButtonColor: "#351255",
                });

                e.target.value = "";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                Swal.fire({
                    icon: "warning",
                    title: "Image Too Large",
                    text: `${file.name} exceeds the 5 MB limit.`,
                    confirmButtonColor: "#351255",
                });

                e.target.value = "";
                return;
            }
        }

        const previews = files.map((file) =>
            URL.createObjectURL(file)
        );

        setFormData((prev) => ({
            ...prev,
            images: [...prev.images, ...files],
        }));

        setImagePreviews((prev) => [
            ...prev,
            ...previews,
        ]);

        e.target.value = "";
    };

    const handleRemoveImage = (index) => {
        const preview = imagePreviews[index];

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setFormData((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index),
        }));

        setImagePreviews((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // --------------------------------------------------
    // DATE VALIDATION
    // --------------------------------------------------

    const getDateDifference = (fromDate, toDate) => {
        const start = new Date(`${fromDate}T00:00:00Z`);
        const end = new Date(`${toDate}T00:00:00Z`);

        return Math.round(
            (end - start) / (1000 * 60 * 60 * 24)
        ) + 1;
    };

    // --------------------------------------------------
    // FORM VALIDATION
    // --------------------------------------------------

    const validateForm = () => {
        if (!formData.name.trim()) {
            return "Vehicle name is required.";
        }

        if (
            !formData.capacity ||
            !Number.isInteger(Number(formData.capacity)) ||
            Number(formData.capacity) < 1
        ) {
            return "Capacity must be a whole number greater than 0.";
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

        // At least one rental or route is required.
        if (
            formData.rentals.length === 0 &&
            formData.routes.length === 0
        ) {
            return "Please add at least one rental or one route.";
        }

        // Validate rentals.
        for (const [index, rental] of formData.rentals.entries()) {
            if (!rental.rental_type) {
                return `Please select rental type for rental ${index + 1}.`;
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
                return `Enter a valid price for rental ${index + 1}.`;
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

        // Validate routes.
        for (const [index, route] of formData.routes.entries()) {
            const routeNumber = index + 1;

            if (!route.from_location.trim()) {
                return `From location is required for route ${routeNumber}.`;
            }

            if (!route.to_location.trim()) {
                return `To location is required for route ${routeNumber}.`;
            }

            if (!route.start_time || !route.end_time) {
                return `Start time and end time are required for route ${routeNumber}.`;
            }

            if (
                route.seat_price === "" ||
                !Number.isFinite(Number(route.seat_price)) ||
                Number(route.seat_price) < 0
            ) {
                return `Enter a valid seat price for route ${routeNumber}.`;
            }

            // Seat names: optional, but all or none, and unique
            const capacity = Number(formData.capacity);
            const seatNames = Array.from({ length: capacity }, (_, k) =>
                (route.seat_names?.[k] ?? "").trim()
            );
            const filledCount = seatNames.filter(Boolean).length;

            if (filledCount > 0) {
                if (filledCount < capacity) {
                    return `Enter all ${capacity} seat names for route ${routeNumber}, or leave them all empty.`;
                }

                if (
                    new Set(seatNames.map((n) => n.toLowerCase())).size !==
                    capacity
                ) {
                    return `Seat names must be unique for route ${routeNumber}.`;
                }
            }

            if (!route.from_date || !route.to_date) {
                return `Please select both dates for route ${routeNumber}.`;
            }

            if (route.from_date < today) {
                return `From date for route ${routeNumber} cannot be in the past.`;
            }

            if (route.to_date < route.from_date) {
                return `To date cannot be before from date for route ${routeNumber}.`;
            }

            const days = getDateDifference(
                route.from_date,
                route.to_date
            );

            if (days > 90) {
                return `Route ${routeNumber} can only generate seats for a maximum of 90 days.`;
            }
        }

        return null;
    };

    // --------------------------------------------------
    // SUBMIT FORM
    // --------------------------------------------------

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

        // Vehicle information
        data.append("name", formData.name.trim());
        data.append("capacity", formData.capacity);
        data.append("display_order", formData.display_order || "0");

        if (formData.vehicle_type.trim()) {
            data.append("vehicle_type", formData.vehicle_type.trim());
        }

        if (formData.class.trim()) {
            data.append("class", formData.class.trim());
        }

        if (formData.facilities.trim()) {
            data.append("facilities", formData.facilities.trim());
        }

        if (formData.fuel_type.trim()) {
            data.append("fuel_type", formData.fuel_type.trim());
        }

        if (formData.bags_per_person !== "") {
            data.append("bags_per_person", formData.bags_per_person);
        }

        if (formData.max_luggage_kg !== "") {
            data.append("max_luggage_kg", formData.max_luggage_kg);
        }

        if (formData.description.trim()) {
            data.append("description", formData.description.trim());
        }

        // Rentals
        formData.rentals.forEach((rental, index) => {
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

        // Routes
        formData.routes.forEach((route, index) => {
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

        // Multiple images
        formData.images.forEach((image) => {
            data.append("images[]", image);
        });

        try {
            setSaving(true);

            const response = await createVehicle(data);

            if (response.data?.status) {
                await Swal.fire({
                    icon: "success",
                    title: "Vehicle Created",
                    text:
                        response.data.message ||
                        "Vehicle created successfully.",
                    confirmButtonColor: "#351255",
                });

                navigate("/vehicles");
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Create Failed",
                    text:
                        response.data?.message ||
                        "Unable to create vehicle.",
                    confirmButtonColor: "#351255",
                });
            }
        } catch (error) {
            console.error("Vehicle create error:", error);

            let errorMessage =
                error.response?.data?.message ||
                "Unable to create vehicle.";

            const validationErrors = error.response?.data?.errors;

            if (validationErrors) {
                const firstError = Object.values(validationErrors)[0];

                if (Array.isArray(firstError)) {
                    errorMessage = firstError[0];
                }
            }

            Swal.fire({
                icon: "error",
                title: "Create Failed",
                text: errorMessage,
                confirmButtonColor: "#351255",
            });
        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // JSX
    // --------------------------------------------------

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <div className="dashboard-main">
                <Navbar />

                <main className="dashboard-content">
                    <div className="create-vehicle-page">

                        {/* PAGE HEADER */}

                        <div className="create-vehicle-header">
                            <div>
                                <h1>Create Vehicle</h1>
                                <p>
                                    Add a vehicle with rental or route
                                    availability.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="create-vehicle-back-button"
                                onClick={() => navigate("/vehicles")}
                                disabled={saving}
                            >
                                Back to Vehicles
                            </button>
                        </div>

                        <form
                            className="create-vehicle-form"
                            onSubmit={handleSubmit}
                        >

                            {/* VEHICLE INFORMATION */}

                            <div className="create-vehicle-card">
                                <div className="create-vehicle-card-header">
                                    <h2>Vehicle Information</h2>
                                    <p>
                                        Enter the basic details of the vehicle.
                                    </p>
                                </div>

                                <div className="create-vehicle-card-body">
                                    <div className="create-vehicle-grid">

                                        <div className="create-vehicle-group">
                                            <label>
                                                Vehicle Name
                                                <span className="required">*</span>
                                            </label>

                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="e.g. Toyota Land Cruiser"
                                                maxLength={255}
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="create-vehicle-group">
                                            <label>Vehicle Type</label>

                                            <input
                                                type="text"
                                                name="vehicle_type"
                                                value={formData.vehicle_type}
                                                onChange={handleChange}
                                                placeholder="e.g. SUV, Bus, Car"
                                                maxLength={100}
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="create-vehicle-group">
                                            <label>Class</label>

                                            <input
                                                type="text"
                                                name="class"
                                                value={formData.class}
                                                onChange={handleChange}
                                                placeholder="e.g. Economy, VIP, Deluxe"
                                                maxLength={100}
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="create-vehicle-group">
                                            <label>Facilities</label>

                                            <input
                                                type="text"
                                                name="facilities"
                                                value={formData.facilities}
                                                onChange={handleChange}
                                                placeholder="e.g. AC, WiFi, Charging Port"
                                                maxLength={255}
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="create-vehicle-group">
                                            <label>Fuel Type</label>

                                            <select
                                                name="fuel_type"
                                                value={formData.fuel_type}
                                                onChange={handleChange}
                                                disabled={saving}
                                            >
                                                <option value="">
                                                    Select Fuel Type
                                                </option>
                                                <option value="Petrol">Petrol</option>
                                                <option value="Diesel">Diesel</option>
                                                <option value="Electric">Electric</option>
                                                <option value="Hybrid">Hybrid</option>
                                                <option value="CNG">CNG</option>
                                            </select>
                                        </div>

                                        <div className="create-vehicle-group">
                                            <label>
                                                Vehicle Capacity
                                                <span className="required">*</span>
                                            </label>

                                            <input
                                                type="number"
                                                name="capacity"
                                                value={formData.capacity}
                                                onChange={handleChange}
                                                placeholder="e.g. 7"
                                                min="1"
                                                step="1"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="create-vehicle-group">
                                            <label>Bags Per Person</label>

                                            <input
                                                type="number"
                                                name="bags_per_person"
                                                value={formData.bags_per_person}
                                                onChange={handleChange}
                                                placeholder="e.g. 2"
                                                min="0"
                                                step="1"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="create-vehicle-group">
                                            <label>Maximum Luggage (KG)</label>

                                            <input
                                                type="number"
                                                name="max_luggage_kg"
                                                value={formData.max_luggage_kg}
                                                onChange={handleChange}
                                                placeholder="e.g. 25"
                                                min="0"
                                                step="0.01"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className="create-vehicle-group">
                                            <label>Display Order</label>

                                            <input
                                                type="number"
                                                name="display_order"
                                                value={formData.display_order}
                                                onChange={handleChange}
                                                min="0"
                                                step="1"
                                                disabled={saving}
                                            />
                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* RENTAL INFORMATION */}

                            <div className="create-vehicle-card">
                                <div className="create-vehicle-card-header">
                                    <h2>Rental Information</h2>
                                    <p>
                                        Add whole-vehicle rental options.
                                        This section is optional if you add routes.
                                    </p>
                                </div>

                                <div className="create-vehicle-card-body">
                                    <div className="create-vehicle-routes">

                                        <div className="create-vehicle-routes-header">
                                            <label>Vehicle Rentals</label>

                                            <button
                                                type="button"
                                                className="create-vehicle-add-route"
                                                onClick={handleAddRental}
                                                disabled={saving}
                                            >
                                                + Add Rental
                                            </button>
                                        </div>

                                        {formData.rentals.length === 0 && (
                                            <p className="create-vehicle-empty">
                                                No rentals added. Click Add Rental
                                                to create a rental option.
                                            </p>
                                        )}

                                        {formData.rentals.map((rental, index) => (
                                            <div
                                                className="create-vehicle-route-card"
                                                key={index}
                                            >
                                                <div className="create-vehicle-route-heading">
                                                    <span>Rental {index + 1}</span>

                                                    <button
                                                        type="button"
                                                        className="create-vehicle-remove-route"
                                                        onClick={() =>
                                                            handleRemoveRental(index)
                                                        }
                                                        disabled={saving}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>

                                                <div className="create-vehicle-route-row">

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            Rental Type
                                                            <span className="required">*</span>
                                                        </label>

                                                        <select
                                                            value={rental.rental_type}
                                                            onChange={(e) =>
                                                                handleRentalChange(
                                                                    index,
                                                                    "rental_type",
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={saving}
                                                        >
                                                            <option value="ONE_WAY">
                                                                One Way
                                                            </option>
                                                            <option value="TWO_WAY">
                                                                Two Way
                                                            </option>
                                                            <option value="PRIVATE">
                                                                Private
                                                            </option>
                                                        </select>
                                                    </div>

                                                    {rental.rental_type !== "PRIVATE" && (
                                                        <>
                                                            <div className="create-vehicle-group">
                                                                <label>
                                                                    From Location
                                                                    <span className="required">*</span>
                                                                </label>

                                                                <input
                                                                    type="text"
                                                                    value={rental.from_location}
                                                                    onChange={(e) =>
                                                                        handleRentalChange(
                                                                            index,
                                                                            "from_location",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    placeholder="e.g. Kathmandu"
                                                                    maxLength={255}
                                                                    disabled={saving}
                                                                />
                                                            </div>

                                                            <div className="create-vehicle-group">
                                                                <label>
                                                                    To Location
                                                                    <span className="required">*</span>
                                                                </label>

                                                                <input
                                                                    type="text"
                                                                    value={rental.to_location}
                                                                    onChange={(e) =>
                                                                        handleRentalChange(
                                                                            index,
                                                                            "to_location",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    placeholder="e.g. Pokhara"
                                                                    maxLength={255}
                                                                    disabled={saving}
                                                                />
                                                            </div>
                                                        </>
                                                    )}

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            Rental Price
                                                            <span className="required">*</span>
                                                        </label>

                                                        <input
                                                            type="number"
                                                            value={rental.price}
                                                            onChange={(e) =>
                                                                handleRentalChange(
                                                                    index,
                                                                    "price",
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="Enter price"
                                                            min="0"
                                                            step="0.01"
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    <div className="create-vehicle-group">
                                                        <label>Available From</label>

                                                        <input
                                                            type="date"
                                                            value={rental.available_from}
                                                            onChange={(e) =>
                                                                handleRentalChange(
                                                                    index,
                                                                    "available_from",
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    <div className="create-vehicle-group">
                                                        <label>Available To</label>

                                                        <input
                                                            type="date"
                                                            value={rental.available_to}
                                                            min={rental.available_from || undefined}
                                                            onChange={(e) =>
                                                                handleRentalChange(
                                                                    index,
                                                                    "available_to",
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                </div>
                                            </div>
                                        ))}

                                    </div>
                                </div>
                            </div>

                            {/* ROUTE INFORMATION */}

                            <div className="create-vehicle-card">
                                <div className="create-vehicle-card-header">
                                    <h2>Route Information</h2>
                                    <p>
                                        Add shared-seat routes and configure
                                        seat prices and availability dates.
                                    </p>
                                </div>

                                <div className="create-vehicle-card-body">
                                    <div className="create-vehicle-routes">

                                        <div className="create-vehicle-routes-header">
                                            <label>Vehicle Routes</label>

                                            <button
                                                type="button"
                                                className="create-vehicle-add-route"
                                                onClick={handleAddRoute}
                                                disabled={saving}
                                            >
                                                + Add Route
                                            </button>
                                        </div>

                                        {formData.routes.length === 0 && (
                                            <p className="create-vehicle-empty">
                                                No routes added. Click Add Route
                                                to create a shared-seat route.
                                            </p>
                                        )}

                                        {formData.routes.map((route, index) => (
                                            <div
                                                className="create-vehicle-route-card"
                                                key={index}
                                            >
                                                <div className="create-vehicle-route-heading">
                                                    <span>Route {index + 1}</span>

                                                    <button
                                                        type="button"
                                                        className="create-vehicle-remove-route"
                                                        onClick={() =>
                                                            handleRemoveRoute(index)
                                                        }
                                                        disabled={saving}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>

                                                <div className="create-vehicle-route-row">

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            From Location
                                                            <span className="required">*</span>
                                                        </label>

                                                        <input
                                                            type="text"
                                                            value={route.from_location}
                                                            onChange={(e) =>
                                                                handleRouteChange(
                                                                    index,
                                                                    "from_location",
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="e.g. Kathmandu"
                                                            maxLength={255}
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            To Location
                                                            <span className="required">*</span>
                                                        </label>

                                                        <input
                                                            type="text"
                                                            value={route.to_location}
                                                            onChange={(e) =>
                                                                handleRouteChange(
                                                                    index,
                                                                    "to_location",
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="e.g. Pokhara"
                                                            maxLength={255}
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            Start Time
                                                            <span className="required">*</span>
                                                        </label>

                                                        <input
                                                            type="time"
                                                            value={route.start_time}
                                                            onChange={(e) =>
                                                                handleRouteChange(
                                                                    index,
                                                                    "start_time",
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            End Time
                                                            <span className="required">*</span>
                                                        </label>

                                                        <input
                                                            type="time"
                                                            value={route.end_time}
                                                            onChange={(e) =>
                                                                handleRouteChange(
                                                                    index,
                                                                    "end_time",
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            Seat Price
                                                            <span className="required">*</span>
                                                        </label>

                                                        <input
                                                            type="number"
                                                            value={route.seat_price}
                                                            onChange={(e) =>
                                                                handleRouteChange(
                                                                    index,
                                                                    "seat_price",
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="Enter seat price"
                                                            min="0"
                                                            step="0.01"
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            Available From
                                                            <span className="required">*</span>
                                                        </label>

                                                        <input
                                                            type="date"
                                                            value={route.from_date}
                                                            min={today}
                                                            onChange={(e) =>
                                                                handleRouteChange(
                                                                    index,
                                                                    "from_date",
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    <div className="create-vehicle-group">
                                                        <label>
                                                            Available To
                                                            <span className="required">*</span>
                                                        </label>

                                                        <input
                                                            type="date"
                                                            value={route.to_date}
                                                            min={route.from_date || today}
                                                            onChange={(e) =>
                                                                handleRouteChange(
                                                                    index,
                                                                    "to_date",
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={saving}
                                                        />
                                                    </div>

                                                    {/* Seat Names: one per seat */}
                                                    <div className="create-vehicle-group create-vehicle-seat-names">
                                                        <label>Seat Names</label>

                                                        {Number(formData.capacity) >= 1 ? (
                                                            <div className="create-vehicle-seat-names-grid">
                                                                {Array.from(
                                                                    { length: Number(formData.capacity) },
                                                                    (_, k) => (
                                                                        <div
                                                                            className="create-vehicle-seat-name-item"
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
                            </div>

                            {/* VEHICLE IMAGES */}

                            <div className="create-vehicle-card">
                                <div className="create-vehicle-card-header">
                                    <h2>Vehicle Images</h2>
                                    <p>
                                        Upload multiple images of the vehicle.
                                        Images are optional.
                                    </p>
                                </div>

                                <div className="create-vehicle-card-body">
                                    <div className="create-vehicle-image-section">

                                        <div className="create-vehicle-image-toolbar">
                                            <div>
                                                <label>Upload Images</label>
                                                <p>
                                                    JPG, JPEG, PNG or WEBP.
                                                    Maximum 5 MB per image.
                                                </p>
                                            </div>

                                            <input
                                                ref={imageInputRef}
                                                type="file"
                                                className="create-vehicle-hidden-file"
                                                accept=".jpg,.jpeg,.png,.webp"
                                                multiple
                                                onChange={handleImageChange}
                                                disabled={saving}
                                            />

                                            <button
                                                type="button"
                                                className="create-vehicle-add-image"
                                                onClick={() =>
                                                    imageInputRef.current?.click()
                                                }
                                                disabled={saving}
                                            >
                                                + Add Image
                                            </button>
                                        </div>

                                        {imagePreviews.length > 0 && (
                                            <div className="create-vehicle-images-preview-grid">
                                                {imagePreviews.map((preview, index) => (
                                                    <div
                                                        className="create-vehicle-image-tile"
                                                        key={index}
                                                    >
                                                        <img
                                                            src={preview}
                                                            alt={`Vehicle ${index + 1}`}
                                                        />

                                                        <button
                                                            type="button"
                                                            className="create-vehicle-remove-image"
                                                            onClick={() =>
                                                                handleRemoveImage(index)
                                                            }
                                                            disabled={saving}
                                                        >
                                                            Remove Image
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                    </div>
                                </div>
                            </div>

                            {/* DESCRIPTION */}

                            <div className="create-vehicle-card">
                                <div className="create-vehicle-card-header">
                                    <h2>Description</h2>
                                    <p>
                                        Add additional information about
                                        the vehicle.
                                    </p>
                                </div>

                                <div className="create-vehicle-card-body">
                                    <div className="create-vehicle-group">
                                        <label>Vehicle Description</label>

                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            placeholder="Enter vehicle description..."
                                            rows={5}
                                            disabled={saving}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* FORM ACTIONS */}

                            <div className="create-vehicle-actions">
                                <button
                                    type="button"
                                    className="create-vehicle-cancel"
                                    onClick={() => navigate("/vehicles")}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="create-vehicle-submit"
                                    disabled={saving}
                                >
                                    {saving ? "Creating..." : "Create Vehicle"}
                                </button>
                            </div>

                        </form>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default CreateVehicle;