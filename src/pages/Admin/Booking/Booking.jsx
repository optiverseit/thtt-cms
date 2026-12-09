import { useEffect, useMemo, useRef, useState } from "react";
import {
    FaTrash,
    FaEye,
    FaTimes,
    FaExternalLinkAlt,
    FaEdit,
    FaSearch,
} from "react-icons/fa";
import Swal from "sweetalert2";
import {
    getAllBookingsCms,
    searchBookingsCms,
    deleteBooking,
    getHeliBookingDocuments,
    updateBookingStatusCms,
    createBookingCms,
    getPackages,
    getPackagePricingTiers,
    initiatePayment,
    getVehicles,
    getPackagesByCategory,
    // NEW (you must add these two in BackendApi.js - see notes)
    getTravelPurposes,
    getRouteVehicleSeats,
} from "../../../api/BackendApi";
import "./Booking.css";
import Navbar from "../../../components/Navbar/Navbar";
import Sidebar from "../../../components/Sidebar/Sidebar";
import Pagination from "../../../components/Pagination/Pagination";

// Helper: safely pull an array out of the different API response shapes
const extractList = (res) => {
    if (Array.isArray(res?.data?.data?.data)) return res.data.data.data;
    if (Array.isArray(res?.data?.data)) return res.data.data;
    if (Array.isArray(res?.data)) return res.data;
    return [];
};

// Helper: an rrv (rental_route_vehicle) is a RENTAL when it has a rental, otherwise a seat based ROUTE
const isRentalOption = (rrv) => Boolean(rrv?.rental || rrv?.rental_id);

const RENTAL_TYPE_LABELS = {
    ONE_WAY: "One Way",
    TWO_WAY: "Two Way",
    PRIVATE: "Private",
};

const getRouteLabel = (route) => {
    if (!route) return "-";
    if (route.from_location && route.to_location) {
        return `${route.from_location} → ${route.to_location}`;
    }
    return route.name || route.title || `Route #${route.id}`;
};

const getRrvLabel = (rrv) => {
    if (!rrv) return "-";
    if (isRentalOption(rrv)) {
        const r = rrv.rental;
        const where = r?.from_location && r?.to_location ? `${r.from_location} → ${r.to_location}` : `Rental #${rrv.rental_id ?? rrv.id}`;
        const price = r?.price != null ? ` - NPR ${Number(r.price).toLocaleString()}` : "";
        return `${where}${price}`;
    }
    const rt = rrv.route;
    const time = rt?.start_time && rt?.end_time ? ` (${String(rt.start_time).slice(0, 5)} - ${String(rt.end_time).slice(0, 5)})` : "";
    return `${getRouteLabel(rt)}${time}`;
};

const emptyApplicant = {
    full_name: "",
    email: "",
    phone_whatsapp: "",
    nationality: "",
    pickup_hotel: "",
    dietary_health_notes: "",
    document: null,
};

const emptyVehicleForm = {
    booking_type: "VEHICLE",
    vehicle_id: "",
    booking_mode: "",
    rental_type: "",
    rental_route_vehicle_id: "",
    travel_purpose_id: "",
    purpose: "",
    number_of_people: 1,
    start_date: "",
    end_date: "",
    from_location: "",
    to_location: "",
    number_of_days: "",
    seat_ids: [],
    applicant: { ...emptyApplicant },
};

const Booking = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBookings, setTotalBookings] = useState(0);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const requestIdRef = useRef(0);

    // Dropdown Data States
    const [packagesList, setPackagesList] = useState([]);
    const [pricingTiersList, setPricingTiersList] = useState([]);
    const [vehiclesList, setVehiclesList] = useState([]);
    const [heliPackagesList, setHeliPackagesList] = useState([]);
    const [heliPricingTiersList, setHeliPricingTiersList] = useState([]);
    const [travelPurposesList, setTravelPurposesList] = useState([]);
    const [routeSeats, setRouteSeats] = useState([]);
    const [seatsLoading, setSeatsLoading] = useState(false);

    const today = new Date().toISOString().split("T")[0];

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    const handleSearchChange = (event) => {
        requestIdRef.current += 1;
        setSearch(event.target.value);
        setPage(1);
        setLoading(true);
    };

    const clearSearch = () => {
        requestIdRef.current += 1;
        setSearch("");
        setDebouncedSearch("");
        setPage(1);
        setLoading(true);
    };

    // HELI DOCUMENT MODAL
    const [showDocumentModal, setShowDocumentModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [heliDocuments, setHeliDocuments] = useState([]);
    const [documentLoading, setDocumentLoading] = useState(false);

    // PACKAGE DETAIL MODAL
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedDetailBooking, setSelectedDetailBooking] = useState(null);

    // UPDATE STATUS MODAL
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [statusBooking, setStatusBooking] = useState(null);
    const [bookingStatus, setBookingStatus] = useState("PENDING");
    const [paymentStatus, setPaymentStatus] = useState("PENDING");
    const [savingStatus, setSavingStatus] = useState(false);

    // CREATE BOOKING MODAL & FORM STATE
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [submittingCreate, setSubmittingCreate] = useState(false);
    const [createForm, setCreateForm] = useState({
        booking_type: "PACKAGE",
        package_id: "",
        pricing_tier_id: "",
        number_of_people: 1,
        start_date: "",
        end_date: "",
        frontend_total_amount: "",
        applicant: { ...emptyApplicant },
    });

    // CREATE VEHICLE BOOKING MODAL & FORM STATE (rental / seat based route flow)
    const [showVehicleModal, setShowVehicleModal] = useState(false);
    const [submittingVehicle, setSubmittingVehicle] = useState(false);
    const [vehicleForm, setVehicleForm] = useState({ ...emptyVehicleForm });

    // CREATE HELI BOOKING MODAL & FORM STATE
    const [showHeliModal, setShowHeliModal] = useState(false);
    const [submittingHeli, setSubmittingHeli] = useState(false);
    const [heliForm, setHeliForm] = useState({
        booking_type: "HELI",
        package_id: "",
        pricing_tier_id: "",
        number_of_people: 1,
        start_date: "",
        end_date: "",
        frontend_total_amount: "",
        travellers: [],
    });

    // Fetch packages and vehicles list on mount safely in parallel
    useEffect(() => {
        const fetchInitialOptions = async () => {
            Promise.all([
                getPackages()
                    .then((res) => setPackagesList(extractList(res)))
                    .catch((err) => {
                        console.error("Failed to fetch packages", err);
                        setPackagesList([]);
                    }),

                getVehicles()
                    .then((resVehicles) => setVehiclesList(extractList(resVehicles)))
                    .catch((err) => {
                        console.error("Failed to fetch vehicles", err);
                        setVehiclesList([]);
                    }),
            ]);
        };
        fetchInitialOptions();
    }, []);

    // Fetch pricing tiers when package_id changes for Package Booking
    useEffect(() => {
        const fetchTiers = async () => {
            if (!createForm.package_id) {
                setPricingTiersList([]);
                return;
            }
            try {
                const res = await getPackagePricingTiers(createForm.package_id);
                const tiersData = Array.isArray(res.data?.data)
                    ? res.data.data
                    : Array.isArray(res.data)
                        ? res.data
                        : [];
                setPricingTiersList(tiersData);
            } catch (err) {
                console.error("Failed to fetch pricing tiers", err);
                setPricingTiersList([]);
            }
        };
        fetchTiers();
    }, [createForm.package_id]);

    // Fetch pricing tiers when package_id changes for Heli Booking
    useEffect(() => {
        const fetchHeliTiers = async () => {
            if (!heliForm.package_id) {
                setHeliPricingTiersList([]);
                return;
            }
            try {
                const res = await getPackagePricingTiers(heliForm.package_id);
                const tiersData = Array.isArray(res.data?.data)
                    ? res.data.data
                    : Array.isArray(res.data)
                        ? res.data
                        : [];
                setHeliPricingTiersList(tiersData);
            } catch (err) {
                console.error("Failed to fetch heli pricing tiers", err);
                setHeliPricingTiersList([]);
            }
        };
        fetchHeliTiers();
    }, [heliForm.package_id]);

    // Automatically calculate total amount for Package Booking
    useEffect(() => {
        if (createForm.pricing_tier_id) {
            const selectedTier = pricingTiersList.find(
                (tier) => String(tier.id) === String(createForm.pricing_tier_id)
            );
            if (selectedTier) {
                const unitPrice = Number(selectedTier.price_npr) || 0;
                const peopleCount = Number(createForm.number_of_people) || 1;
                const calculatedTotal = unitPrice * peopleCount;
                setCreateForm((prev) => ({
                    ...prev,
                    frontend_total_amount: calculatedTotal,
                }));
            }
        } else {
            setCreateForm((prev) => ({
                ...prev,
                frontend_total_amount: "",
            }));
        }
    }, [createForm.pricing_tier_id, createForm.number_of_people, pricingTiersList]);

    // ---------------------------------------------------------------
    // VEHICLE BOOKING - derived data (no extra API calls for options)
    // ---------------------------------------------------------------
    const selectedVehicleObj = vehiclesList.find(
        (v) => String(v.id) === String(vehicleForm.vehicle_id)
    );

    // All active rental / route links of the selected vehicle
    const allOptions = useMemo(() => {
        if (!selectedVehicleObj) return [];
        const direct =
            selectedVehicleObj.rental_route_vehicles ??
            selectedVehicleObj.rentalRouteVehicles;
        if (Array.isArray(direct)) return direct;

        // Fallback: find any array on the vehicle whose items look like rental/route links
        const found = Object.values(selectedVehicleObj).find(
            (v) =>
                Array.isArray(v) &&
                v.length > 0 &&
                v[0] &&
                typeof v[0] === "object" &&
                ("rental" in v[0] || "route" in v[0] || "rental_id" in v[0] || "route_id" in v[0])
        );
        return Array.isArray(found) ? found : [];
    }, [selectedVehicleObj]);

    const rentalOptions = useMemo(() => allOptions.filter(isRentalOption), [allOptions]);
    const routeOptions = useMemo(() => allOptions.filter((o) => !isRentalOption(o)), [allOptions]);
    const rentalTypes = useMemo(
        () => [...new Set(rentalOptions.map((o) => o.rental?.rental_type).filter(Boolean))],
        [rentalOptions]
    );

    // Options shown in the last dropdown, depending on the chosen mode / rental type
    const availableOptions =
        vehicleForm.booking_mode === "RENTAL"
            ? rentalOptions.filter(
                (o) => !vehicleForm.rental_type || o.rental?.rental_type === vehicleForm.rental_type
            )
            : vehicleForm.booking_mode === "ROUTE"
                ? routeOptions
                : [];

    // Private rental: there is no rental to pick, so the private rental is selected automatically
    const isPrivateSelected =
        vehicleForm.booking_mode === "RENTAL" && vehicleForm.rental_type === "PRIVATE";

    const selectedOption = isPrivateSelected
        ? availableOptions[0]
        : allOptions.find(
            (o) => String(o.id) === String(vehicleForm.rental_route_vehicle_id)
        );
    const optionIsRental = isRentalOption(selectedOption);
    const optionIsRoute = Boolean(selectedOption) && !optionIsRental;

    const rentalType = selectedOption?.rental?.rental_type;
    const endDateRequired = optionIsRental && ["TWO_WAY", "PRIVATE"].includes(rentalType);
    const endDateDisabled = optionIsRoute || (optionIsRental && rentalType === "ONE_WAY");
    const isPrivateRental = optionIsRental && rentalType === "PRIVATE";

    // Fetch seats for a seat based route on the selected travel date
    useEffect(() => {
        if (!showVehicleModal || !optionIsRoute || !vehicleForm.start_date) {
            setRouteSeats([]);
            return;
        }
        let cancelled = false;
        setSeatsLoading(true);
        getRouteVehicleSeats(selectedOption.id, vehicleForm.start_date)
            .then((res) => {
                if (!cancelled) setRouteSeats(extractList(res));
            })
            .catch((err) => {
                console.error("Failed to fetch seats", err);
                if (!cancelled) setRouteSeats([]);
            })
            .finally(() => {
                if (!cancelled) setSeatsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [showVehicleModal, optionIsRoute, selectedOption?.id, vehicleForm.start_date]);

    const selectedSeats = routeSeats.filter((s) =>
        vehicleForm.seat_ids.includes(s.id)
    );

    // Rental => whole vehicle price (NOT multiplied by people)
    // Private rental => rental price x number of days
    // Route  => sum of selected seat prices
    const vehicleTotal = useMemo(() => {
        if (optionIsRental) {
            const price = Number(selectedOption?.rental?.price) || 0;
            if (isPrivateRental) {
                const days = Number(vehicleForm.number_of_days) || 0;
                return days > 0 ? price * days : price;
            }
            return price;
        }
        if (optionIsRoute) {
            return selectedSeats.reduce((sum, s) => sum + (Number(s.price) || 0), 0);
        }
        return "";
    }, [
        optionIsRental,
        optionIsRoute,
        isPrivateRental,
        vehicleForm.number_of_days,
        selectedOption,
        selectedSeats,
    ]);

    const vehiclePeopleCount = optionIsRoute
        ? vehicleForm.seat_ids.length
        : Number(vehicleForm.number_of_people) || 1;

    // Automatically initialize heli travellers array when number of people changes
    useEffect(() => {
        const count = Number(heliForm.number_of_people) || 1;
        setHeliForm((prev) => {
            const currentTravellers = [...prev.travellers];
            if (currentTravellers.length < count) {
                for (let i = currentTravellers.length; i < count; i++) {
                    currentTravellers.push({
                        name: "",
                        nationality: "",
                        identity_number: "",
                        weight: "",
                        luggage: "",
                        email: "",
                        whatsapp_phone: "",
                        preferred_flight_date: "",
                        pickup_hotel: "",
                        passport_nid_image: null,
                        pp_size_photo: null,
                        confirmed_flight_ticket_image: null,
                        travel_insurance_image: null,
                    });
                }
            } else if (currentTravellers.length > count) {
                currentTravellers.splice(count);
            }
            return { ...prev, travellers: currentTravellers };
        });
    }, [heliForm.number_of_people]);

    // Automatically calculate total amount for Heli Booking based on selected pricing tier and number of people
    useEffect(() => {
        if (heliForm.pricing_tier_id) {
            const selectedTier = heliPricingTiersList.find(
                (tier) => String(tier.id) === String(heliForm.pricing_tier_id)
            );
            if (selectedTier) {
                const unitPrice = Number(selectedTier.price_npr) || 0;
                const peopleCount = Number(heliForm.number_of_people) || 1;
                const calculatedTotal = unitPrice * peopleCount;
                setHeliForm((prev) => ({
                    ...prev,
                    frontend_total_amount: calculatedTotal,
                }));
            }
        } else {
            setHeliForm((prev) => ({
                ...prev,
                frontend_total_amount: "",
            }));
        }
    }, [heliForm.pricing_tier_id, heliForm.number_of_people, heliPricingTiersList]);

    const handleOpenCreateModal = () => {
        setCreateForm({
            booking_type: "PACKAGE",
            package_id: "",
            pricing_tier_id: "",
            number_of_people: 1,
            start_date: "",
            end_date: "",
            frontend_total_amount: "",
            applicant: { ...emptyApplicant },
        });
        setPricingTiersList([]);
        setShowCreateModal(true);
    };

    const handleCloseCreateModal = () => {
        if (submittingCreate) return;
        setShowCreateModal(false);
    };

    const handleOpenVehicleModal = async () => {
        setVehicleForm({
            ...emptyVehicleForm,
            seat_ids: [],
            applicant: { ...emptyApplicant },
        });
        setRouteSeats([]);
        setShowVehicleModal(true);

        try {
            const res = await getTravelPurposes();
            setTravelPurposesList(extractList(res));
        } catch (err) {
            console.error("Failed to fetch travel purposes", err);
            setTravelPurposesList([]);
        }
    };

    const handleCloseVehicleModal = () => {
        if (submittingVehicle) return;
        setShowVehicleModal(false);
    };

    const handleOpenHeliModal = async () => {
        setHeliForm({
            booking_type: "HELI",
            package_id: "",
            pricing_tier_id: "",
            number_of_people: 1,
            start_date: "",
            end_date: "",
            frontend_total_amount: "",
            travellers: [{
                name: "",
                nationality: "",
                identity_number: "",
                weight: "",
                luggage: "",
                email: "",
                whatsapp_phone: "",
                preferred_flight_date: "",
                pickup_hotel: "",
                passport_nid_image: null,
                pp_size_photo: null,
                confirmed_flight_ticket_image: null,
                travel_insurance_image: null,
            }],
        });
        setHeliPricingTiersList([]);
        setShowHeliModal(true);

        try {
            const res = await getPackagesByCategory("Heli Services");
            setHeliPackagesList(extractList(res));
        } catch (err) {
            console.error("Failed to fetch heli packages by category", err);
            setHeliPackagesList([]);
        }
    };

    const handleCloseHeliModal = () => {
        if (submittingHeli) return;
        setShowHeliModal(false);
    };

    const handleCreateInputChange = (e) => {
        const { name, value } = e.target;
        setCreateForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleApplicantInputChange = (e) => {
        const { name, value } = e.target;
        setCreateForm((prev) => ({
            ...prev,
            applicant: { ...prev.applicant, [name]: value },
        }));
    };

    const handleApplicantFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setCreateForm((prev) => ({
            ...prev,
            applicant: { ...prev.applicant, document: file },
        }));
    };

    // VEHICLE HANDLERS
    const handleVehicleInputChange = (e) => {
        const { name, value } = e.target;
        setVehicleForm((prev) => {
            const updated = { ...prev, [name]: value };
            if (name === "vehicle_id" || name === "booking_mode" || name === "rental_type") {
                updated.rental_route_vehicle_id = "";
                updated.seat_ids = [];
                updated.end_date = "";
                updated.number_of_people = 1;
                updated.from_location = "";
                updated.to_location = "";
                updated.number_of_days = "";
            }
            if (name === "vehicle_id") {
                updated.booking_mode = "";
                updated.rental_type = "";
            }
            if (name === "booking_mode") {
                updated.rental_type = "";
            }
            if (name === "rental_route_vehicle_id") {
                updated.seat_ids = [];
                updated.end_date = "";
                updated.number_of_people = 1;
                updated.from_location = "";
                updated.to_location = "";
                updated.number_of_days = "";
            }
            if (name === "start_date") {
                updated.seat_ids = [];
            }
            return updated;
        });
    };

    const handleToggleSeat = (seat) => {
        if (seat.is_booked) return;
        setVehicleForm((prev) => {
            const exists = prev.seat_ids.includes(seat.id);
            return {
                ...prev,
                seat_ids: exists
                    ? prev.seat_ids.filter((id) => id !== seat.id)
                    : [...prev.seat_ids, seat.id],
            };
        });
    };

    const handleVehicleApplicantInputChange = (e) => {
        const { name, value } = e.target;
        setVehicleForm((prev) => ({
            ...prev,
            applicant: { ...prev.applicant, [name]: value },
        }));
    };

    const handleVehicleApplicantFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setVehicleForm((prev) => ({
            ...prev,
            applicant: { ...prev.applicant, document: file },
        }));
    };

    const handleHeliInputChange = (e) => {
        const { name, value } = e.target;
        setHeliForm((prev) => {
            const updated = { ...prev, [name]: value };
            if (name === "package_id") {
                updated.pricing_tier_id = "";
            }
            return updated;
        });
    };

    const handleHeliTravellerFieldChange = (index, field, value) => {
        setHeliForm((prev) => {
            const updatedTravellers = [...prev.travellers];
            updatedTravellers[index] = {
                ...updatedTravellers[index],
                [field]: value,
            };
            return { ...prev, travellers: updatedTravellers };
        });
    };

    const handleHeliTravellerFileChange = (index, field, file) => {
        setHeliForm((prev) => {
            const updatedTravellers = [...prev.travellers];
            updatedTravellers[index] = {
                ...updatedTravellers[index],
                [field]: file,
            };
            return { ...prev, travellers: updatedTravellers };
        });
    };

    const handleCreateFormSubmit = async (e) => {
        e.preventDefault();
        setSubmittingCreate(true);

        const formData = new FormData();
        formData.append("booking_type", createForm.booking_type);
        formData.append("number_of_people", createForm.number_of_people);
        formData.append("start_date", createForm.start_date);
        if (createForm.end_date) formData.append("end_date", createForm.end_date);
        formData.append("frontend_total_amount", createForm.frontend_total_amount);

        if (createForm.package_id) formData.append("package_id", createForm.package_id);
        if (createForm.pricing_tier_id) formData.append("pricing_tier_id", createForm.pricing_tier_id);

        Object.keys(createForm.applicant).forEach((key) => {
            if (createForm.applicant[key] !== null && createForm.applicant[key] !== "") {
                formData.append(`applicant[${key}]`, createForm.applicant[key]);
            }
        });

        try {
            const response = await createBookingCms(formData);
            if (response.data?.status) {
                const newBooking = response.data.data;
                const bookingId = newBooking?.id;

                if (bookingId) {
                    try {
                        await initiatePayment({
                            booking_id: bookingId,
                            provider: "PAYLATER",
                        });
                    } catch (payError) {
                        console.error("Payment initiation error:", payError);
                    }
                }

                await Swal.fire({
                    icon: "success",
                    title: "Created",
                    text: response.data.message || "Booking created successfully.",
                    confirmButtonColor: "#351255",
                });
                setShowCreateModal(false);
                fetchBookings();
            }
        } catch (error) {
            console.error("Booking create error:", error);
            Swal.fire({
                icon: "error",
                title: "Failed",
                text: error.response?.data?.message || "Unable to create booking.",
                confirmButtonColor: "#351255",
            });
        } finally {
            setSubmittingCreate(false);
        }
    };

    const handleVehicleFormSubmit = async (e) => {
        e.preventDefault();

        if (!selectedOption) {
            Swal.fire({
                icon: "warning",
                title: "Select an option",
                text: "Please select a rental or route for the vehicle.",
                confirmButtonColor: "#351255",
            });
            return;
        }

        if (optionIsRoute && vehicleForm.seat_ids.length === 0) {
            Swal.fire({
                icon: "warning",
                title: "Select seats",
                text: "Please select at least one seat.",
                confirmButtonColor: "#351255",
            });
            return;
        }

        setSubmittingVehicle(true);

        const formData = new FormData();
        formData.append("booking_type", "VEHICLE");
        formData.append("number_of_people", vehiclePeopleCount);
        formData.append("start_date", vehicleForm.start_date);
        if (vehicleForm.end_date && !endDateDisabled) {
            formData.append("end_date", vehicleForm.end_date);
        }
        formData.append("frontend_total_amount", vehicleTotal === "" ? 0 : vehicleTotal);

        formData.append("rental_route_vehicle_id", selectedOption.id);
        formData.append("travel_purpose_id", vehicleForm.travel_purpose_id);
        if (vehicleForm.purpose) formData.append("purpose", vehicleForm.purpose);

        if (isPrivateRental) {
            formData.append("from_location", vehicleForm.from_location.trim());
            formData.append("to_location", vehicleForm.to_location.trim());
            formData.append("number_of_days", vehicleForm.number_of_days);
        }

        if (optionIsRoute) {
            vehicleForm.seat_ids.forEach((seatId, i) => {
                formData.append(`seat_ids[${i}]`, seatId);
            });
        }

        Object.keys(vehicleForm.applicant).forEach((key) => {
            if (vehicleForm.applicant[key] !== null && vehicleForm.applicant[key] !== "") {
                formData.append(`applicant[${key}]`, vehicleForm.applicant[key]);
            }
        });

        try {
            const response = await createBookingCms(formData);
            if (response.data?.status) {
                const newBooking = response.data.data;
                const bookingId = newBooking?.id;

                if (bookingId) {
                    try {
                        await initiatePayment({
                            booking_id: bookingId,
                            provider: "PAYLATER",
                        });
                    } catch (payError) {
                        console.error("Vehicle payment initiation error:", payError);
                    }
                }

                await Swal.fire({
                    icon: "success",
                    title: "Created",
                    text: response.data.message || "Vehicle booking created successfully.",
                    confirmButtonColor: "#351255",
                });
                setShowVehicleModal(false);
                fetchBookings();
            }
        } catch (error) {
            console.error("Vehicle booking create error:", error);
            const errors = error.response?.data?.errors;
            const firstError = errors ? Object.values(errors)[0]?.[0] : null;
            Swal.fire({
                icon: "error",
                title: "Failed",
                text:
                    firstError ||
                    error.response?.data?.message ||
                    "Unable to create vehicle booking.",
                confirmButtonColor: "#351255",
            });
        } finally {
            setSubmittingVehicle(false);
        }
    };

    const handleHeliFormSubmit = async (e) => {
        e.preventDefault();
        setSubmittingHeli(true);

        const formData = new FormData();
        formData.append("booking_type", heliForm.booking_type);
        formData.append("number_of_people", heliForm.number_of_people);
        formData.append("start_date", heliForm.start_date);
        if (heliForm.end_date) formData.append("end_date", heliForm.end_date);
        formData.append("frontend_total_amount", heliForm.frontend_total_amount);
        if (heliForm.package_id) formData.append("package_id", heliForm.package_id);
        if (heliForm.pricing_tier_id) formData.append("pricing_tier_id", heliForm.pricing_tier_id);

        heliForm.travellers.forEach((traveller, index) => {
            Object.keys(traveller).forEach((key) => {
                const val = traveller[key];
                if (val !== null && val !== "") {
                    formData.append(`travellers[${index}][${key}]`, val);
                }
            });
        });

        try {
            const response = await createBookingCms(formData);
            if (response.data?.status) {
                const newBooking = response.data.data;
                const bookingId = newBooking?.id;

                if (bookingId) {
                    try {
                        await initiatePayment({
                            booking_id: bookingId,
                            provider: "PAYLATER",
                        });
                    } catch (payError) {
                        console.error("Heli payment initiation error:", payError);
                    }
                }

                await Swal.fire({
                    icon: "success",
                    title: "Created",
                    text: response.data.message || "Heli booking created successfully.",
                    confirmButtonColor: "#351255",
                });
                setShowHeliModal(false);
                fetchBookings();
            }
        } catch (error) {
            console.error("Heli booking create error:", error);
            Swal.fire({
                icon: "error",
                title: "Failed",
                text: error.response?.data?.message || "Unable to create heli booking.",
                confirmButtonColor: "#351255",
            });
        } finally {
            setSubmittingHeli(false);
        }
    };

    // FETCH BOOKINGS
    const fetchBookings = async () => {
        const requestId = ++requestIdRef.current;
        try {
            setLoading(true);

            const response = debouncedSearch
                ? await searchBookingsCms(debouncedSearch, page)
                : await getAllBookingsCms(page);

            if (requestId !== requestIdRef.current) return;

            if (response.data?.status) {
                setBookings(response.data.data.data || []);
                setTotalPages(response.data.data.last_page || 1);
                setTotalBookings(response.data.data.total || 0);
            }
        } catch (error) {
            if (requestId !== requestIdRef.current) return;
            console.error("Booking fetch error:", error);

            Swal.fire({
                icon: "error",
                title: "Failed",
                text: error.response?.data?.message || "Unable to fetch bookings.",
                confirmButtonColor: "#351255",
            });
        } finally {
            if (requestId === requestIdRef.current) setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
        return () => { requestIdRef.current += 1; };
    }, [page, debouncedSearch]);

    // DELETE BOOKING
    const handleDelete = async (booking) => {
        const result = await Swal.fire({
            icon: "warning",
            title: "Delete Booking?",
            text: `Are you sure you want to delete "${booking.booking_reference || `Booking #${booking.id}`}"?`,
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#d33",
            cancelButtonColor: "#351255",
        });

        if (!result.isConfirmed) return;

        try {
            const response = await deleteBooking(booking.id);

            if (response.data?.status) {
                await Swal.fire({
                    icon: "success",
                    title: "Deleted",
                    text: response.data?.message || "Booking deleted successfully.",
                    confirmButtonColor: "#351255",
                });

                if (bookings.length === 1 && page > 1) {
                    setPage((prev) => prev - 1);
                } else {
                    fetchBookings();
                }
            }
        } catch (error) {
            console.error("Booking delete error:", error);
            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: error.response?.data?.message || "Unable to delete booking.",
                confirmButtonColor: "#351255",
            });
        }
    };

    const handleViewDetail = (booking) => {
        setSelectedDetailBooking(booking);
        setShowDetailModal(true);
    };

    const closeDetailModal = () => {
        setShowDetailModal(false);
        setSelectedDetailBooking(null);
    };

    const handleViewDocuments = async (booking) => {
        try {
            setSelectedBooking(booking);
            setShowDocumentModal(true);
            setDocumentLoading(true);
            setHeliDocuments([]);

            const response = await getHeliBookingDocuments(
                booking.id,
                booking.package_id
            );

            if (response.data?.status) {
                setHeliDocuments(response.data.data || []);
            }
        } catch (error) {
            console.error("Heli document fetch error:", error);
            Swal.fire({
                icon: "error",
                title: "Failed",
                text: error.response?.data?.message || "Unable to fetch heli documents.",
                confirmButtonColor: "#351255",
            });
        } finally {
            setDocumentLoading(false);
        }
    };

    const closeDocumentModal = () => {
        setShowDocumentModal(false);
        setSelectedBooking(null);
        setHeliDocuments([]);
    };

    const getPayLaterPayment = (booking) => {
        const payments = Array.isArray(booking?.payments) ? booking.payments : [];
        return [...payments]
            .filter((payment) => payment.provider === "PAYLATER")
            .sort((a, b) => Number(b.id) - Number(a.id))[0] || null;
    };

    const canEditPaymentStatus = (booking) => {
        if (!booking) return false;
        const payments = Array.isArray(booking.payments) ? booking.payments : [];
        const payLaterPayment = getPayLaterPayment(booking);
        if (!payLaterPayment) return false;
        if (booking.payment_status === "PAID") return false;
        if (payLaterPayment.status === "PAID") return false;
        if (payments.some((payment) => payment.status === "PAID")) return false;
        return true;
    };

    const handleOpenStatusModal = (booking) => {
        setStatusBooking(booking);
        setBookingStatus(booking.status || "PENDING");
        setPaymentStatus(booking.payment_status || "PENDING");
        setShowStatusModal(true);
    };

    const closeStatusModal = () => {
        if (savingStatus) return;
        setShowStatusModal(false);
        setStatusBooking(null);
    };

    const handleUpdateStatus = async () => {
        if (!statusBooking || savingStatus) return;

        const bookingId = statusBooking.id;
        const payload = {};

        if (bookingStatus !== statusBooking.status) {
            payload.status = bookingStatus;
        }

        if (
            canEditPaymentStatus(statusBooking) &&
            paymentStatus !== statusBooking.payment_status
        ) {
            payload.payment_status = paymentStatus;
        }

        if (Object.keys(payload).length === 0) {
            setShowStatusModal(false);
            setStatusBooking(null);
            await Swal.fire({
                icon: "info",
                title: "No Changes",
                text: "You have not changed any status.",
                confirmButtonColor: "#351255",
            });
            return;
        }

        setShowStatusModal(false);
        setStatusBooking(null);

        await new Promise((resolve) => setTimeout(resolve, 0));

        if (payload.payment_status === "PAID") {
            const confirmation = await Swal.fire({
                icon: "warning",
                title: "Confirm Payment?",
                text: "This will mark the PAYLATER payment as PAID. You cannot change its payment status afterward.",
                showCancelButton: true,
                confirmButtonText: "Yes, Mark as Paid",
                cancelButtonText: "Cancel",
                confirmButtonColor: "#351255",
            });

            if (!confirmation.isConfirmed) return;
        }

        try {
            setSavingStatus(true);
            const response = await updateBookingStatusCms(bookingId, payload);

            if (response.data?.status) {
                await fetchBookings();
                await Swal.fire({
                    icon: "success",
                    title: "Updated",
                    text: response.data?.message || "Booking status updated successfully.",
                    confirmButtonColor: "#351255",
                });
            } else {
                throw new Error(response.data?.message || "Update failed.");
            }
        } catch (error) {
            console.error("Booking status update error:", error);
            await Swal.fire({
                icon: "error",
                title: "Update Failed",
                text: error.response?.data?.message || error.message || "Unable to update booking status.",
                confirmButtonColor: "#351255",
            });
        } finally {
            setSavingStatus(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "null";
        return new Date(date).toLocaleDateString();
    };

    const formatAmount = (amount) => {
        if (amount === null || amount === undefined) return "null";
        return `NPR ${Number(amount).toLocaleString()}`;
    };

    // Vehicle info now comes from transports -> rental_route_vehicle -> vehicle
    const getVehicleId = (booking) => {
        const transport = booking.transports?.find(
            (item) => item.rental_route_vehicle?.vehicle
        );
        const vehicle = transport?.rental_route_vehicle?.vehicle;
        if (!vehicle) return "null";
        return vehicle.name || vehicle.title || `#${vehicle.id}`;
    };

    const getHeliId = (booking) => {
        const transport = booking.transports?.find((item) => item.heli_id);
        return transport?.heli_id ?? "null";
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "CONFIRMED":
            case "COMPLETED":
            case "PAID":
                return "status-active";
            case "CANCELLED":
            case "FAILED":
                return "status-inactive";
            default:
                return "status-pending";
        }
    };

    const renderDetailField = (label, value) => (
        <div>
            <span>{label}</span>
            <strong>{value ?? "-"}</strong>
        </div>
    );

    const labelStyle = { display: "block", fontSize: "12px", fontWeight: 500, marginBottom: "4px", color: "#555" };

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <div className="dashboard-main">
                <Navbar />

                <main className="dashboard-content">
                    <div className="booking-page">
                        {/* HEADER */}
                        <div className="booking-header">
                            <div>
                                <h1>Bookings</h1>
                                <p>View and manage customer bookings in Trip Himalaya.</p>
                            </div>
                            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                                <button className="create-category-button" onClick={handleOpenCreateModal}>
                                    <span>+</span> Create Booking
                                </button>
                                <button className="create-category-button" onClick={handleOpenVehicleModal}>
                                    <span>+</span> Create Vehicle Booking
                                </button>
                                <button className="create-category-button" onClick={handleOpenHeliModal}>
                                    <span>+</span> Create Heli Booking
                                </button>
                            </div>
                        </div>

                        {/* TABLE */}
                        <div className="booking-table-card">
                            <div className="booking-table-header">
                                <div>
                                    <h2>Booking List</h2>
                                    <p>
                                        {totalBookings} {totalBookings === 1 ? "booking" : "bookings"}
                                    </p>
                                </div>
                                <div style={{ position: "relative", width: "100%", maxWidth: "320px" }}>
                                    <FaSearch style={{ position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)", color: "#777", pointerEvents: "none" }} />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={handleSearchChange}
                                        placeholder="Search bookings..."
                                        aria-label="Search bookings"
                                        style={{ width: "100%", boxSizing: "border-box", padding: "11px 36px 11px 38px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", outlineColor: "#351255" }}
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={clearSearch}
                                            aria-label="Clear search"
                                            style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", border: "none", background: "transparent", cursor: "pointer", color: "#777" }}
                                        >
                                            <FaTimes />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="booking-table-responsive">
                                <table className="booking-table">
                                    <thead>
                                        <tr>
                                            <th>S.N.</th>
                                            <th>Booking Reference</th>
                                            <th>User Email</th>
                                            <th>Type</th>
                                            <th>Package Name</th>
                                            <th>Pricing Tier</th>
                                            <th>Vehicle</th>
                                            <th>Heli ID</th>
                                            <th>People</th>
                                            <th>Travel Date</th>
                                            <th>End Date</th>
                                            <th>Total Amount</th>
                                            <th>Status</th>
                                            <th>Payment Status</th>
                                            <th>Created At</th>
                                            <th className="action-column">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan="16" className="table-message">
                                                    <div className="booking-loader"></div>
                                                    Loading bookings...
                                                </td>
                                            </tr>
                                        ) : bookings.length === 0 ? (
                                            <tr>
                                                <td colSpan="16" className="table-message">
                                                    No bookings found.
                                                </td>
                                            </tr>
                                        ) : (
                                            bookings.map((booking, index) => (
                                                <tr key={booking.id}>
                                                    <td>{(page - 1) * 10 + index + 1}</td>
                                                    <td>
                                                        <span className="booking-reference">
                                                            {booking.booking_reference ?? "null"}
                                                        </span>
                                                    </td>
                                                    <td>{booking.user?.email ?? "null"}</td>
                                                    <td>
                                                        <span className="booking-type">
                                                            {booking.booking_type ?? "null"}
                                                        </span>
                                                    </td>
                                                    <td>{booking.package?.title ?? "null"}</td>
                                                    <td>{booking.pricing_tier?.service ?? "null"}</td>
                                                    <td>{getVehicleId(booking)}</td>
                                                    <td>{getHeliId(booking)}</td>
                                                    <td>{booking.number_of_people ?? "null"}</td>
                                                    <td>{formatDate(booking.start_date)}</td>
                                                    <td>{formatDate(booking.end_date)}</td>
                                                    <td>
                                                        <span className="booking-amount">
                                                            {formatAmount(booking.total_amount)}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`status-badge ${getStatusClass(booking.status)}`}>
                                                            {booking.status ?? "null"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`status-badge ${getStatusClass(booking.payment_status)}`}>
                                                            {booking.payment_status ?? "null"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {booking.created_at ? new Date(booking.created_at).toLocaleDateString() : "null"}
                                                    </td>
                                                    <td className="action-column">
                                                        <div className="action-buttons">
                                                            <button
                                                                type="button"
                                                                className="view-document-button"
                                                                onClick={() =>
                                                                    booking.booking_type === "HELI"
                                                                        ? handleViewDocuments(booking)
                                                                        : handleViewDetail(booking)
                                                                }
                                                            >
                                                                <FaEye /> View Detail
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="view-document-button"
                                                                onClick={() => handleOpenStatusModal(booking)}
                                                            >
                                                                <FaEdit /> Update Status
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <Pagination
                                page={page}
                                totalPages={totalPages}
                                onPageChange={setPage}
                            />
                        </div>
                    </div>
                </main>
            </div>

            {/* =====================================================
                UPDATE STATUS MODAL
            ===================================================== */}
            {showStatusModal && statusBooking && (
                <div
                    className="booking-modal-overlay"
                    onClick={closeStatusModal}
                >
                    <div
                        className="booking-document-modal"
                        style={{
                            maxWidth: "520px",
                            width: "95%",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="booking-modal-header">
                            <div>
                                <h2>Update Booking Status</h2>
                                <p>
                                    {statusBooking.booking_reference ||
                                        `Booking #${statusBooking.id}`}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="booking-modal-close"
                                onClick={closeStatusModal}
                                disabled={savingStatus}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="booking-modal-body">
                            <div className="booking-modal-summary">
                                {renderDetailField("Booking ID", statusBooking.id)}

                                {renderDetailField("Booking Type", statusBooking.booking_type)}

                                {renderDetailField(
                                    "Total Amount",
                                    formatAmount(statusBooking.total_amount)
                                )}

                                {renderDetailField(
                                    "Payment Provider",
                                    getPayLaterPayment(statusBooking)
                                        ? "PAYLATER"
                                        : statusBooking.payments?.[0]?.provider || "-"
                                )}
                            </div>

                            <div
                                style={{
                                    marginTop: "24px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "18px",
                                }}
                            >
                                <div>
                                    <label
                                        htmlFor="booking-status-select"
                                        style={{
                                            display: "block",
                                            fontWeight: 600,
                                            marginBottom: "8px",
                                            color: "#351255",
                                        }}
                                    >
                                        Booking Status
                                    </label>

                                    <select
                                        id="booking-status-select"
                                        value={bookingStatus}
                                        onChange={(e) => setBookingStatus(e.target.value)}
                                        disabled={savingStatus}
                                        style={{
                                            width: "100%",
                                            padding: "12px",
                                            borderRadius: "8px",
                                            border: "1px solid #ddd",
                                            background: "#fff",
                                            color: "#351255",
                                            fontSize: "14px",
                                            fontWeight: 500,
                                        }}
                                    >
                                        <option value="PENDING">PENDING</option>
                                        <option value="CONFIRMED">CONFIRMED</option>
                                        <option value="CANCELLED">CANCELLED</option>
                                        <option value="COMPLETED">COMPLETED</option>
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="payment-status-select"
                                        style={{
                                            display: "block",
                                            fontWeight: 600,
                                            marginBottom: "8px",
                                            color: "#351255",
                                        }}
                                    >
                                        Payment Status
                                    </label>

                                    <select
                                        id="payment-status-select"
                                        value={paymentStatus}
                                        onChange={(e) => setPaymentStatus(e.target.value)}
                                        disabled={
                                            savingStatus ||
                                            !canEditPaymentStatus(statusBooking)
                                        }
                                        style={{
                                            width: "100%",
                                            padding: "12px",
                                            borderRadius: "8px",
                                            border: "1px solid #ddd",
                                            background: canEditPaymentStatus(statusBooking)
                                                ? "#fff"
                                                : "#f5f5f5",
                                            color: "#351255",
                                            WebkitTextFillColor: "#351255",
                                            cursor: canEditPaymentStatus(statusBooking)
                                                ? "pointer"
                                                : "not-allowed",
                                        }}
                                    >
                                        <option value="PENDING" style={{ color: "#351255", backgroundColor: "#fff" }}>
                                            PENDING
                                        </option>
                                        <option value="PAID" style={{ color: "#351255", backgroundColor: "#fff" }}>
                                            PAID
                                        </option>
                                        <option value="FAILED" style={{ color: "#351255", backgroundColor: "#fff" }}>
                                            FAILED
                                        </option>
                                    </select>

                                    <p
                                        style={{
                                            fontSize: "12px",
                                            color: "#777",
                                            marginTop: "8px",
                                        }}
                                    >
                                        {statusBooking.payment_status === "PAID"
                                            ? "This booking is already paid. Payment status cannot be changed."
                                            : canEditPaymentStatus(statusBooking)
                                                ? "Payment status can be updated because this is an unpaid PAYLATER booking."
                                                : "Payment status can only be updated for unpaid PAYLATER bookings."}
                                    </p>
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                    gap: "12px",
                                    marginTop: "28px",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={closeStatusModal}
                                    disabled={savingStatus}
                                    style={{
                                        padding: "11px 18px",
                                        border: "1px solid #ddd",
                                        borderRadius: "8px",
                                        background: "#fff",
                                        color: "#351255",
                                        fontSize: "14px",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    onClick={handleUpdateStatus}
                                    disabled={savingStatus}
                                    style={{
                                        padding: "11px 20px",
                                        border: "none",
                                        borderRadius: "8px",
                                        background: "#351255",
                                        color: "#fff",
                                        fontWeight: 600,
                                        cursor: savingStatus ? "not-allowed" : "pointer",
                                        opacity: savingStatus ? 0.6 : 1,
                                    }}
                                >
                                    {savingStatus ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* =====================================================
                BOOKING DETAIL MODAL (Package + Vehicle)
            ===================================================== */}
            {showDetailModal && selectedDetailBooking && (
                <div
                    className="booking-modal-overlay"
                    onClick={closeDetailModal}
                >
                    <div
                        className="booking-document-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="booking-modal-header">
                            <div>
                                <h2>Booking Details</h2>
                                <p>
                                    {selectedDetailBooking.booking_reference ||
                                        `Booking #${selectedDetailBooking.id}`}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="booking-modal-close"
                                onClick={closeDetailModal}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="booking-modal-body">
                            <div className="booking-modal-summary">
                                {renderDetailField("Booking ID", selectedDetailBooking.id)}

                                {renderDetailField("Booking Reference", selectedDetailBooking.booking_reference)}

                                {renderDetailField("Booking Type", selectedDetailBooking.booking_type)}

                                {selectedDetailBooking.booking_type !== "VEHICLE" && (
                                    <>
                                        {renderDetailField("Package", selectedDetailBooking.package?.title)}

                                        {renderDetailField("Pricing Tier", selectedDetailBooking.pricing_tier?.service)}

                                        {renderDetailField("Age Group", selectedDetailBooking.pricing_tier?.age_group)}
                                    </>
                                )}

                                {renderDetailField("Number of People", selectedDetailBooking.number_of_people)}

                                {renderDetailField("Start Date", formatDate(selectedDetailBooking.start_date))}

                                {renderDetailField("End Date", formatDate(selectedDetailBooking.end_date))}

                                {renderDetailField("Total Amount", formatAmount(selectedDetailBooking.total_amount))}

                                {renderDetailField("Status", selectedDetailBooking.status)}

                                {renderDetailField("Payment Status", selectedDetailBooking.payment_status)}
                            </div>

                            {/* VEHICLE / TRANSPORT DETAILS */}
                            {selectedDetailBooking.booking_type === "VEHICLE" &&
                                selectedDetailBooking.transports?.length > 0 && (
                                    <div style={{ marginTop: "24px" }}>
                                        <h3 style={{ marginBottom: "15px", color: "#351255" }}>
                                            Vehicle Details
                                        </h3>

                                        {(() => {
                                            const transports = selectedDetailBooking.transports;
                                            const first = transports[0];
                                            const rrv = first?.rental_route_vehicle;
                                            const vehicle = rrv?.vehicle;
                                            const rentalBooking = isRentalOption(rrv);
                                            const seatNumbers = transports
                                                .map((t) =>
                                                    t.seat
                                                        ? t.seat.seat_name ?? `#${t.seat.id}`
                                                        : null
                                                )
                                                .filter(Boolean);

                                            return (
                                                <div className="booking-modal-summary">
                                                    {renderDetailField(
                                                        "Vehicle",
                                                        vehicle?.name || vehicle?.title || (vehicle ? `Vehicle #${vehicle.id}` : "-")
                                                    )}
                                                    {renderDetailField("Booking Mode", rentalBooking ? "Rental (whole vehicle)" : "Seat based route")}
                                                    {rentalBooking
                                                        ? renderDetailField(
                                                            "Rental Type",
                                                            rrv?.rental?.rental_type
                                                                ? String(rrv.rental.rental_type).replace("_", " ")
                                                                : "-"
                                                        )
                                                        : renderDetailField("Route", getRouteLabel(rrv?.route))}
                                                    {first?.from_location &&
                                                        renderDetailField("From Location", first.from_location)}
                                                    {first?.to_location &&
                                                        renderDetailField("To Location", first.to_location)}
                                                    {first?.days != null &&
                                                        renderDetailField("Days", first.days)}
                                                    {!rentalBooking &&
                                                        renderDetailField(
                                                            "Seats",
                                                            seatNumbers.length ? seatNumbers.join(", ") : "-"
                                                        )}
                                                    {renderDetailField(
                                                        "Travel Purpose",
                                                        first?.travel_purpose?.name ||
                                                        first?.travel_purpose?.title ||
                                                        "-"
                                                    )}
                                                    {renderDetailField("Purpose Note", first?.purpose)}
                                                    {renderDetailField(
                                                        "Transport Amount",
                                                        formatAmount(
                                                            transports.reduce(
                                                                (sum, t) => sum + (Number(t.amount) || 0),
                                                                0
                                                            )
                                                        )
                                                    )}
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}

                            {/* USER DETAILS */}
                            <div style={{ marginTop: "24px" }}>
                                <h3 style={{ marginBottom: "15px", color: "#351255" }}>
                                    User Details
                                </h3>

                                <div className="booking-modal-summary">
                                    {renderDetailField(
                                        "Name",
                                        [
                                            selectedDetailBooking.user?.first_name,
                                            selectedDetailBooking.user?.middle_name,
                                            selectedDetailBooking.user?.last_name,
                                        ]
                                            .filter(Boolean)
                                            .join(" ") || "-"
                                    )}

                                    {renderDetailField("Email", selectedDetailBooking.user?.email)}

                                    {renderDetailField(
                                        "Phone",
                                        `${selectedDetailBooking.user?.country_code || ""}${selectedDetailBooking.user?.phone || "-"}`
                                    )}

                                    {renderDetailField("Gender", selectedDetailBooking.user?.gender)}

                                    {renderDetailField(
                                        "Date of Birth",
                                        selectedDetailBooking.user?.date_of_birth
                                            ? formatDate(selectedDetailBooking.user.date_of_birth)
                                            : "-"
                                    )}

                                    {renderDetailField("Nationality", selectedDetailBooking.user?.nationality)}

                                    {renderDetailField("Address", selectedDetailBooking.user?.address)}

                                    {renderDetailField("City", selectedDetailBooking.user?.city)}

                                    {renderDetailField("State", selectedDetailBooking.user?.state)}

                                    {renderDetailField("Country", selectedDetailBooking.user?.country)}

                                    {renderDetailField("Postal Code", selectedDetailBooking.user?.postal_code)}
                                </div>
                            </div>

                            {/* APPLICANT DETAILS */}
                            {selectedDetailBooking.package_applicants?.length > 0 && (
                                <div style={{ marginTop: "24px" }}>
                                    <h3 style={{ marginBottom: "15px", color: "#351255" }}>
                                        Applicant Details
                                    </h3>

                                    {selectedDetailBooking.package_applicants.map(
                                        (applicant, index) => (
                                            <div
                                                key={applicant.id || index}
                                                style={{ marginBottom: "18px" }}
                                            >
                                                {selectedDetailBooking.package_applicants.length > 1 && (
                                                    <h4 style={{ marginBottom: "10px", color: "#351255" }}>
                                                        Applicant {index + 1}
                                                    </h4>
                                                )}

                                                <div className="booking-modal-summary">
                                                    {renderDetailField("Full Name", applicant.full_name)}

                                                    {renderDetailField("Email Address", applicant.email)}

                                                    {renderDetailField("Phone / WhatsApp", applicant.phone_whatsapp)}

                                                    {renderDetailField(
                                                        "Travel Date",
                                                        formatDate(selectedDetailBooking.start_date)
                                                    )}

                                                    {renderDetailField("Nationality", applicant.nationality)}

                                                    {renderDetailField("Pickup / Hotel in Nepal", applicant.pickup_hotel)}

                                                    {renderDetailField("Dietary / Health Notes", applicant.dietary_health_notes)}
                                                </div>

                                                {applicant.document && (
                                                    <div
                                                        className="booking-document-files"
                                                        style={{ marginTop: "12px" }}
                                                    >
                                                        <a
                                                            href={applicant.document}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="booking-document-link"
                                                        >
                                                            <FaExternalLinkAlt />
                                                            Applicant Document
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* =====================================================
                HELI DOCUMENT MODAL
            ===================================================== */}
            {showDocumentModal && selectedBooking && (
                <div
                    className="booking-modal-overlay"
                    onClick={closeDocumentModal}
                >
                    <div
                        className="booking-document-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="booking-modal-header">
                            <div>
                                <h2>Helicopter Booking Documents</h2>
                                <p>
                                    {selectedBooking.booking_reference ||
                                        `Booking #${selectedBooking.id}`}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="booking-modal-close"
                                onClick={closeDocumentModal}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="booking-modal-body">
                            <div className="booking-modal-summary">
                                {renderDetailField("Booking ID", selectedBooking.id)}

                                {renderDetailField("Package ID", selectedBooking.package_id)}

                                {renderDetailField("Passengers", selectedBooking.number_of_people)}

                                {renderDetailField("Start Date", formatDate(selectedBooking.start_date))}
                            </div>

                            {documentLoading ? (
                                <div className="booking-document-empty">
                                    <div className="booking-loader"></div>
                                    Loading documents...
                                </div>
                            ) : heliDocuments.length === 0 ? (
                                <div className="booking-document-empty">
                                    No traveller documents found for this booking.
                                </div>
                            ) : (
                                <div className="booking-traveller-list">
                                    {heliDocuments.map((document, index) => (
                                        <div
                                            className="booking-traveller-card"
                                            key={document.id || index}
                                        >
                                            <div className="booking-traveller-header">
                                                <div>
                                                    <span>Traveller {index + 1}</span>

                                                    <h3>{document.name || "Unnamed Traveller"}</h3>
                                                </div>

                                                <span className="booking-traveller-number">
                                                    #{index + 1}
                                                </span>
                                            </div>

                                            <div className="booking-traveller-info">
                                                {renderDetailField("Name", document.name)}

                                                {renderDetailField("Nationality", document.nationality)}

                                                {renderDetailField("Identity Number", document.identity_number)}

                                                {renderDetailField(
                                                    "Weight",
                                                    document.weight != null ? `${document.weight} kg` : "-"
                                                )}

                                                {renderDetailField(
                                                    "Luggage",
                                                    document.luggage != null ? `${document.luggage} kg` : "-"
                                                )}

                                                {renderDetailField("Email Address", document.email)}

                                                {renderDetailField("WhatsApp Phone Number", document.whatsapp_phone)}

                                                {renderDetailField(
                                                    "Preferred Flight Date",
                                                    document.preferred_flight_date
                                                        ? formatDate(document.preferred_flight_date)
                                                        : "-"
                                                )}

                                                {renderDetailField("Pickup Hotel in Kathmandu / Pokhara", document.pickup_hotel)}
                                            </div>

                                            <div className="booking-document-files">
                                                {document.passport_nid_image && (
                                                    <a
                                                        href={document.passport_nid_image}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="booking-document-link"
                                                    >
                                                        <FaExternalLinkAlt />
                                                        Passport / NID
                                                    </a>
                                                )}

                                                {document.pp_size_photo && (
                                                    <a
                                                        href={document.pp_size_photo}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="booking-document-link"
                                                    >
                                                        <FaExternalLinkAlt />
                                                        PP Size Photo
                                                    </a>
                                                )}

                                                {document.confirmed_flight_ticket_image && (
                                                    <a
                                                        href={document.confirmed_flight_ticket_image}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="booking-document-link"
                                                    >
                                                        <FaExternalLinkAlt />
                                                        Flight Ticket
                                                    </a>
                                                )}

                                                {document.travel_insurance_image && (
                                                    <a
                                                        href={document.travel_insurance_image}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="booking-document-link"
                                                    >
                                                        <FaExternalLinkAlt />
                                                        Travel Insurance
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* CREATE BOOKING MODAL */}
            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal-card" style={{ maxWidth: "700px", maxHeight: "90vh", display: "flex", flexDirection: "column" }}>
                        <div className="modal-header">
                            <h2>Create New Booking</h2>
                            <button className="modal-close-btn" onClick={handleCloseCreateModal}>
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleCreateFormSubmit} className="modal-form" style={{ overflowY: "auto", flex: 1 }}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                                <div className="form-group">
                                    <label>Booking Type *</label>
                                    <select
                                        name="booking_type"
                                        value={createForm.booking_type}
                                        onChange={handleCreateInputChange}
                                        className="modal-select"
                                    >
                                        <option value="PACKAGE">PACKAGE</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Number of People *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        name="number_of_people"
                                        value={createForm.number_of_people}
                                        onChange={handleCreateInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Package *</label>
                                    <select
                                        name="package_id"
                                        value={createForm.package_id}
                                        onChange={handleCreateInputChange}
                                        className="modal-select"
                                        required
                                    >
                                        <option value="" disabled>-- Select Package --</option>
                                        {Array.isArray(packagesList) && packagesList.map((pkg) => (
                                            <option key={pkg.id} value={pkg.id}>
                                                {pkg.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Pricing Tier *</label>
                                    <select
                                        name="pricing_tier_id"
                                        value={createForm.pricing_tier_id}
                                        onChange={handleCreateInputChange}
                                        className="modal-select"
                                        required
                                        disabled={!createForm.package_id}
                                    >
                                        <option value="" disabled>-- Select Pricing Tier --</option>
                                        {Array.isArray(pricingTiersList) && pricingTiersList.map((tier) => (
                                            <option key={tier.id} value={tier.id}>
                                                {tier.service} ({tier.age_group}) - NPR {tier.price_npr}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Start Date *</label>
                                    <input
                                        type="date"
                                        name="start_date"
                                        value={createForm.start_date}
                                        onChange={handleCreateInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        name="end_date"
                                        value={createForm.end_date}
                                        onChange={handleCreateInputChange}
                                    />
                                </div>

                                <div className="form-group" style={{ gridColumn: "span 2" }}>
                                    <label>Total Amount (NPR)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="frontend_total_amount"
                                        value={createForm.frontend_total_amount}
                                        readOnly
                                        style={{ background: "#faf8fb", cursor: "not-allowed" }}
                                    />
                                </div>
                            </div>

                            {/* PACKAGE APPLICANT */}
                            <div style={{ marginTop: "15px", borderTop: "1px solid #eee9f0", paddingTop: "15px" }}>
                                <h3 style={{ color: "#351255", fontSize: "14px", marginBottom: "12px" }}>Package Applicant Details</h3>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Full Name *</label>
                                        <input type="text" name="full_name" placeholder="Full Name *" value={createForm.applicant.full_name} onChange={handleApplicantInputChange} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Email Address *</label>
                                        <input type="email" name="email" placeholder="Email Address *" value={createForm.applicant.email} onChange={handleApplicantInputChange} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Phone / WhatsApp *</label>
                                        <input type="text" name="phone_whatsapp" placeholder="Phone / WhatsApp *" value={createForm.applicant.phone_whatsapp} onChange={handleApplicantInputChange} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Nationality *</label>
                                        <input type="text" name="nationality" placeholder="Nationality *" value={createForm.applicant.nationality} onChange={handleApplicantInputChange} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Pickup Hotel</label>
                                        <input type="text" name="pickup_hotel" placeholder="Pickup Hotel" value={createForm.applicant.pickup_hotel} onChange={handleApplicantInputChange} />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Document</label>
                                        <input type="file" onChange={handleApplicantFileChange} accept="image/*,.pdf" />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px", gridColumn: "span 2" }}>
                                        <label style={labelStyle}>Dietary / Health Notes</label>
                                        <textarea
                                            name="dietary_health_notes"
                                            placeholder="Dietary / Health Notes"
                                            value={createForm.applicant.dietary_health_notes}
                                            onChange={handleApplicantInputChange}
                                            rows="2"
                                            style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", outlineColor: "#351255", boxSizing: "border-box" }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={handleCloseCreateModal} disabled={submittingCreate}>
                                    Cancel
                                </button>
                                <button type="submit" className="create-category-button" disabled={submittingCreate}>
                                    {submittingCreate ? "Saving..." : "Save Booking"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* =====================================================
                CREATE VEHICLE BOOKING MODAL (Rental / Seat based route)
            ===================================================== */}
            {showVehicleModal && (
                <div className="modal-overlay">
                    <div className="modal-card" style={{ maxWidth: "700px", maxHeight: "90vh", display: "flex", flexDirection: "column" }}>
                        <div className="modal-header">
                            <h2>Create New Vehicle Booking</h2>
                            <button className="modal-close-btn" onClick={handleCloseVehicleModal}>
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleVehicleFormSubmit} className="modal-form" style={{ overflowY: "auto", flex: 1 }}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                                <div className="form-group">
                                    <label>Booking Type *</label>
                                    <select
                                        name="booking_type"
                                        value={vehicleForm.booking_type}
                                        onChange={handleVehicleInputChange}
                                        className="modal-select"
                                    >
                                        <option value="VEHICLE">VEHICLE</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Select Vehicle *</label>
                                    <select
                                        name="vehicle_id"
                                        value={vehicleForm.vehicle_id}
                                        onChange={handleVehicleInputChange}
                                        className="modal-select"
                                        required
                                    >
                                        <option value="" disabled>-- Select Vehicle --</option>
                                        {Array.isArray(vehiclesList) && vehiclesList.map((veh) => (
                                            <option key={veh.id} value={veh.id}>
                                                {veh.name || veh.title || `Vehicle #${veh.id}`}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Booking Mode *</label>
                                    <select
                                        name="booking_mode"
                                        value={vehicleForm.booking_mode}
                                        onChange={handleVehicleInputChange}
                                        className="modal-select"
                                        required
                                        disabled={!vehicleForm.vehicle_id}
                                    >
                                        <option value="" disabled>-- Select Rental or Route --</option>
                                        <option value="RENTAL" disabled={rentalOptions.length === 0}>
                                            Rental (whole vehicle){rentalOptions.length === 0 ? " - not available" : ""}
                                        </option>
                                        <option value="ROUTE" disabled={routeOptions.length === 0}>
                                            Route (seat based){routeOptions.length === 0 ? " - not available" : ""}
                                        </option>
                                    </select>
                                    {vehicleForm.vehicle_id && allOptions.length === 0 && (
                                        <p style={{ fontSize: "12px", color: "#c0392b", marginTop: "6px" }}>
                                            This vehicle has no active rental or route.
                                            <br />
                                            Fields received for this vehicle: {Object.keys(selectedVehicleObj || {}).join(", ") || "none"}
                                        </p>
                                    )}
                                </div>

                                {vehicleForm.booking_mode === "RENTAL" ? (
                                    <div className="form-group">
                                        <label>Rental Type *</label>
                                        <select
                                            name="rental_type"
                                            value={vehicleForm.rental_type}
                                            onChange={handleVehicleInputChange}
                                            className="modal-select"
                                            required
                                        >
                                            <option value="" disabled>-- One Way / Two Way / Private --</option>
                                            {rentalTypes.map((t) => (
                                                <option key={t} value={t}>
                                                    {RENTAL_TYPE_LABELS[t] || t}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                ) : (
                                    <div />
                                )}

                                {!isPrivateSelected && (
                                <div className="form-group" style={{ gridColumn: "span 2" }}>
                                    <label>{vehicleForm.booking_mode === "ROUTE" ? "Route *" : "Rental *"}</label>
                                    <select
                                        name="rental_route_vehicle_id"
                                        value={vehicleForm.rental_route_vehicle_id}
                                        onChange={handleVehicleInputChange}
                                        className="modal-select"
                                        required
                                        disabled={
                                            !vehicleForm.booking_mode ||
                                            (vehicleForm.booking_mode === "RENTAL" && !vehicleForm.rental_type)
                                        }
                                    >
                                        <option value="" disabled>
                                            {!vehicleForm.booking_mode
                                                ? "-- Select booking mode first --"
                                                : vehicleForm.booking_mode === "RENTAL" && !vehicleForm.rental_type
                                                    ? "-- Select rental type first --"
                                                    : availableOptions.length === 0
                                                        ? "-- Nothing available --"
                                                        : vehicleForm.booking_mode === "ROUTE"
                                                            ? "-- Select Route --"
                                                            : "-- Select Rental --"}
                                        </option>
                                        {availableOptions.map((opt) => (
                                            <option key={opt.id} value={opt.id}>
                                                {getRrvLabel(opt)}
                                            </option>
                                        ))}
                                    </select>
                                    {selectedOption && (
                                        <p style={{ fontSize: "12px", color: "#777", marginTop: "6px" }}>
                                            {optionIsRental
                                                ? "Whole vehicle rental. The price is for the entire vehicle (not per person)."
                                                : "Seat based route. Pick a travel date, then choose the seats."}
                                        </p>
                                    )}
                                </div>
                                )}

                                {isPrivateRental && (
                                    <>
                                        <div className="form-group">
                                            <label>From Location *</label>
                                            <input
                                                type="text"
                                                name="from_location"
                                                maxLength={255}
                                                placeholder="e.g. Kathmandu"
                                                value={vehicleForm.from_location}
                                                onChange={handleVehicleInputChange}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>To Location *</label>
                                            <input
                                                type="text"
                                                name="to_location"
                                                maxLength={255}
                                                placeholder="e.g. Pokhara"
                                                value={vehicleForm.to_location}
                                                onChange={handleVehicleInputChange}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Number of Days *</label>
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                name="number_of_days"
                                                placeholder="e.g. 3"
                                                value={vehicleForm.number_of_days}
                                                onChange={handleVehicleInputChange}
                                                required
                                            />
                                        </div>
                                    </>
                                )}

                                <div className="form-group">
                                    <label>Travel Purpose *</label>
                                    <select
                                        name="travel_purpose_id"
                                        value={vehicleForm.travel_purpose_id}
                                        onChange={handleVehicleInputChange}
                                        className="modal-select"
                                        required
                                    >
                                        <option value="" disabled>-- Select Travel Purpose --</option>
                                        {Array.isArray(travelPurposesList) && travelPurposesList.map((tp) => (
                                            <option key={tp.id} value={tp.id}>
                                                {tp.name || tp.title || tp.purpose || `Purpose #${tp.id}`}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Purpose Note</label>
                                    <input
                                        type="text"
                                        name="purpose"
                                        maxLength={255}
                                        placeholder="Optional note"
                                        value={vehicleForm.purpose}
                                        onChange={handleVehicleInputChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>{optionIsRoute ? "Travel Date *" : "Start Date *"}</label>
                                    <input
                                        type="date"
                                        name="start_date"
                                        min={today}
                                        value={vehicleForm.start_date}
                                        onChange={handleVehicleInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>End Date{endDateRequired ? " *" : ""}</label>
                                    <input
                                        type="date"
                                        name="end_date"
                                        min={vehicleForm.start_date || today}
                                        value={endDateDisabled ? "" : vehicleForm.end_date}
                                        onChange={handleVehicleInputChange}
                                        required={endDateRequired}
                                        disabled={endDateDisabled}
                                        style={endDateDisabled ? { background: "#faf8fb", cursor: "not-allowed" } : undefined}
                                    />
                                    {endDateDisabled && (
                                        <p style={{ fontSize: "12px", color: "#777", marginTop: "6px" }}>
                                            {optionIsRoute
                                                ? "Not needed for seat based routes."
                                                : "Not needed for one way rentals."}
                                        </p>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Number of People *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        name="number_of_people"
                                        value={optionIsRoute ? vehicleForm.seat_ids.length : vehicleForm.number_of_people}
                                        onChange={handleVehicleInputChange}
                                        required
                                        readOnly={optionIsRoute}
                                        style={optionIsRoute ? { background: "#faf8fb", cursor: "not-allowed" } : undefined}
                                    />
                                    {optionIsRoute && (
                                        <p style={{ fontSize: "12px", color: "#777", marginTop: "6px" }}>
                                            Matches the number of selected seats.
                                        </p>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Total Amount (NPR)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="frontend_total_amount"
                                        value={vehicleTotal}
                                        readOnly
                                        style={{ background: "#faf8fb", cursor: "not-allowed" }}
                                        placeholder="Will be calculated automatically"
                                    />
                                </div>
                            </div>

                            {/* SEAT SELECTION (seat based route only) */}
                            {optionIsRoute && (
                                <div style={{ marginTop: "15px", borderTop: "1px solid #eee9f0", paddingTop: "15px" }}>
                                    <h3 style={{ color: "#351255", fontSize: "14px", marginBottom: "12px" }}>
                                        Select Seats ({vehicleForm.seat_ids.length} selected)
                                    </h3>

                                    {!vehicleForm.start_date ? (
                                        <p style={{ fontSize: "13px", color: "#777" }}>
                                            Select a travel date to see available seats.
                                        </p>
                                    ) : seatsLoading ? (
                                        <p style={{ fontSize: "13px", color: "#777" }}>Loading seats...</p>
                                    ) : routeSeats.length === 0 ? (
                                        <p style={{ fontSize: "13px", color: "#777" }}>
                                            No seats available for this date.
                                        </p>
                                    ) : (
                                        <>
                                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(86px, 1fr))", gap: "10px" }}>
                                                {routeSeats.map((seat) => {
                                                    const isSelected = vehicleForm.seat_ids.includes(seat.id);
                                                    const isBooked = Boolean(seat.is_booked);
                                                    return (
                                                        <button
                                                            key={seat.id}
                                                            type="button"
                                                            disabled={isBooked}
                                                            onClick={() => handleToggleSeat(seat)}
                                                            title={isBooked ? "Already booked" : "Click to select"}
                                                            style={{
                                                                padding: "8px 6px",
                                                                borderRadius: "8px",
                                                                border: isSelected ? "2px solid #351255" : "1px solid #ddd",
                                                                background: isBooked ? "#eee" : isSelected ? "#351255" : "#fff",
                                                                color: isBooked ? "#999" : isSelected ? "#fff" : "#351255",
                                                                cursor: isBooked ? "not-allowed" : "pointer",
                                                                fontSize: "12px",
                                                                fontWeight: 600,
                                                                textDecoration: isBooked ? "line-through" : "none",
                                                            }}
                                                        >
                                                            <div>{seat.seat_name ?? `#${seat.id}`}</div>
                                                            <div style={{ fontSize: "11px", fontWeight: 400 }}>
                                                                NPR {Number(seat.price || 0).toLocaleString()}
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <div style={{ display: "flex", gap: "16px", marginTop: "10px", fontSize: "12px", color: "#777" }}>
                                                <span>⬜ Available</span>
                                                <span style={{ color: "#351255", fontWeight: 600 }}>🟪 Selected</span>
                                                <span>▫️ Booked</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* VEHICLE APPLICANT */}
                            <div style={{ marginTop: "15px", borderTop: "1px solid #eee9f0", paddingTop: "15px" }}>
                                <h3 style={{ color: "#351255", fontSize: "14px", marginBottom: "12px" }}>Applicant Details</h3>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Full Name *</label>
                                        <input type="text" name="full_name" placeholder="Full Name *" value={vehicleForm.applicant.full_name} onChange={handleVehicleApplicantInputChange} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Email Address *</label>
                                        <input type="email" name="email" placeholder="Email Address *" value={vehicleForm.applicant.email} onChange={handleVehicleApplicantInputChange} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Phone / WhatsApp *</label>
                                        <input type="text" name="phone_whatsapp" placeholder="Phone / WhatsApp *" value={vehicleForm.applicant.phone_whatsapp} onChange={handleVehicleApplicantInputChange} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Nationality *</label>
                                        <input type="text" name="nationality" placeholder="Nationality *" value={vehicleForm.applicant.nationality} onChange={handleVehicleApplicantInputChange} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Pickup Hotel</label>
                                        <input type="text" name="pickup_hotel" placeholder="Pickup Hotel" value={vehicleForm.applicant.pickup_hotel} onChange={handleVehicleApplicantInputChange} />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px" }}>
                                        <label style={labelStyle}>Document</label>
                                        <input type="file" onChange={handleVehicleApplicantFileChange} accept="image/*,.pdf" />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: "10px", gridColumn: "span 2" }}>
                                        <label style={labelStyle}>Dietary / Health Notes</label>
                                        <textarea
                                            name="dietary_health_notes"
                                            placeholder="Dietary / Health Notes"
                                            value={vehicleForm.applicant.dietary_health_notes}
                                            onChange={handleVehicleApplicantInputChange}
                                            rows="2"
                                            style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", outlineColor: "#351255", boxSizing: "border-box" }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={handleCloseVehicleModal} disabled={submittingVehicle}>
                                    Cancel
                                </button>
                                <button type="submit" className="create-category-button" disabled={submittingVehicle}>
                                    {submittingVehicle ? "Saving..." : "Save Vehicle Booking"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CREATE HELI BOOKING MODAL */}
            {showHeliModal && (
                <div className="modal-overlay">
                    <div className="modal-card" style={{ maxWidth: "750px", maxHeight: "90vh", display: "flex", flexDirection: "column" }}>
                        <div className="modal-header">
                            <h2>Create New Helicopter Booking</h2>
                            <button className="modal-close-btn" onClick={handleCloseHeliModal}>
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleHeliFormSubmit} className="modal-form" style={{ overflowY: "auto", flex: 1 }}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                                <div className="form-group">
                                    <label>Booking Type *</label>
                                    <select
                                        name="booking_type"
                                        value={heliForm.booking_type}
                                        onChange={handleHeliInputChange}
                                        className="modal-select"
                                    >
                                        <option value="HELI">HELI</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Number of People / Passengers *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        name="number_of_people"
                                        value={heliForm.number_of_people}
                                        onChange={handleHeliInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Select Heli Package *</label>
                                    <select
                                        name="package_id"
                                        value={heliForm.package_id}
                                        onChange={handleHeliInputChange}
                                        className="modal-select"
                                        required
                                    >
                                        <option value="" disabled>-- Select Heli Package --</option>
                                        {Array.isArray(heliPackagesList) && heliPackagesList.map((pkg) => (
                                            <option key={pkg.id} value={pkg.id}>
                                                {pkg.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Pricing Tier *</label>
                                    <select
                                        name="pricing_tier_id"
                                        value={heliForm.pricing_tier_id}
                                        onChange={handleHeliInputChange}
                                        className="modal-select"
                                        required
                                        disabled={!heliForm.package_id}
                                    >
                                        <option value="" disabled>-- Select Pricing Tier --</option>
                                        {Array.isArray(heliPricingTiersList) && heliPricingTiersList.map((tier) => (
                                            <option key={tier.id} value={tier.id}>
                                                {tier.service} ({tier.age_group}) - NPR {tier.price_npr}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Start Date *</label>
                                    <input
                                        type="date"
                                        name="start_date"
                                        value={heliForm.start_date}
                                        onChange={handleHeliInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        name="end_date"
                                        value={heliForm.end_date}
                                        onChange={handleHeliInputChange}
                                    />
                                </div>

                                <div className="form-group" style={{ gridColumn: "span 2" }}>
                                    <label>Total Amount (NPR)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="frontend_total_amount"
                                        value={heliForm.frontend_total_amount}
                                        readOnly
                                        style={{ background: "#faf8fb", cursor: "not-allowed" }}
                                    />
                                </div>
                            </div>

                            {/* DYNAMIC HELI TRAVELLERS */}
                            <div style={{ marginTop: "20px" }}>
                                <h3 style={{ color: "#351255", fontSize: "16px", marginBottom: "15px", borderBottom: "1px solid #eee9f0", paddingBottom: "8px" }}>
                                    Traveller / Applicant Document Details ({heliForm.travellers.length})
                                </h3>

                                {heliForm.travellers.map((traveller, index) => (
                                    <div key={index} style={{ background: "#faf8fb", border: "1px solid #eae5ee", borderRadius: "8px", padding: "16px", marginBottom: "16px" }}>
                                        <h4 style={{ color: "#351255", fontSize: "14px", marginBottom: "12px" }}>
                                            Traveller #{index + 1}
                                        </h4>
                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Name *</label>
                                                <input
                                                    type="text"
                                                    placeholder="Name *"
                                                    value={traveller.name}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "name", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Nationality *</label>
                                                <input
                                                    type="text"
                                                    placeholder="Nationality *"
                                                    value={traveller.nationality}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "nationality", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Identity Number (Passport/NID) *</label>
                                                <input
                                                    type="text"
                                                    placeholder="Identity Number *"
                                                    value={traveller.identity_number}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "identity_number", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Weight (kg) *</label>
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    placeholder="Weight (kg) *"
                                                    value={traveller.weight}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "weight", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Luggage (kg)</label>
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    placeholder="Luggage (kg)"
                                                    value={traveller.luggage}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "luggage", e.target.value)}
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Email Address *</label>
                                                <input
                                                    type="email"
                                                    placeholder="Email Address *"
                                                    value={traveller.email}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "email", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>WhatsApp Phone Number *</label>
                                                <input
                                                    type="text"
                                                    placeholder="WhatsApp Phone *"
                                                    value={traveller.whatsapp_phone}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "whatsapp_phone", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Preferred Flight Date *</label>
                                                <input
                                                    type="date"
                                                    value={traveller.preferred_flight_date}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "preferred_flight_date", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px", gridColumn: "span 2" }}>
                                                <label style={labelStyle}>Pickup Hotel in Kathmandu / Pokhara</label>
                                                <input
                                                    type="text"
                                                    placeholder="Pickup Hotel"
                                                    value={traveller.pickup_hotel}
                                                    onChange={(e) => handleHeliTravellerFieldChange(index, "pickup_hotel", e.target.value)}
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Passport / NID Image *</label>
                                                <input
                                                    type="file"
                                                    accept="image/*,.pdf"
                                                    onChange={(e) => handleHeliTravellerFileChange(index, "passport_nid_image", e.target.files[0])}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>PP Size Photo *</label>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => handleHeliTravellerFileChange(index, "pp_size_photo", e.target.files[0])}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Flight Ticket Image</label>
                                                <input
                                                    type="file"
                                                    accept="image/*,.pdf"
                                                    onChange={(e) => handleHeliTravellerFileChange(index, "confirmed_flight_ticket_image", e.target.files[0])}
                                                />
                                            </div>
                                            <div className="form-group" style={{ marginBottom: "10px" }}>
                                                <label style={labelStyle}>Travel Insurance Image</label>
                                                <input
                                                    type="file"
                                                    accept="image/*,.pdf"
                                                    onChange={(e) => handleHeliTravellerFileChange(index, "travel_insurance_image", e.target.files[0])}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={handleCloseHeliModal} disabled={submittingHeli}>
                                    Cancel
                                </button>
                                <button type="submit" className="create-category-button" disabled={submittingHeli}>
                                    {submittingHeli ? "Saving..." : "Save Heli Booking"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Booking;