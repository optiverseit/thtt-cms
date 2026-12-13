import axiosInstance from "../service/axiosInstance";
import axios from "axios";

export const loginUser = (loginData) => {
    return axiosInstance.post("/auth/login", loginData);
};

export const googleLogin = (idToken) => {
    return axiosInstance.post("/auth/google", {
        id_token: idToken,
    });
};

//SEARCHS
// DONE
export const searchPackagesCms = (search, page = 1) => {
    return axiosInstance.get("/packages/cms/search", {
        params: {
            search,
            page,
        },
    });
};


export const searchInsurancePricingTiersCms = (search, page = 1) => {
    return axiosInstance.get("/insurance-pricing-tiers/cms/search", {
        params: {
            search,
            page,
        },
    });
};


export const searchPackagePricingTiersCms = (search, page = 1) => {
    return axiosInstance.get("/package-pricing-tiers/cms/search", {
        params: {
            search,
            page,
        },
    });
};

export const searchPackageItinerariesCms = (search, page = 1) => {
    return axiosInstance.get("/package-itineraries/cms/search", {
        params: {
            search,
            page,
        },
    });
};

export const searchInsurancePlansCms = (search, page = 1) => {
    return axiosInstance.get("/insurance-plans/cms/search", {
        params: {
            search,
            page,
        },
    });
};

// DONE
export const searchBookingsCms = (search, page = 1) => {
    return axiosInstance.get("/bookings/cms/search", {
        params: {
            search,
            page,
        },
    });
};

// DONE
export const searchInsuranceApplicationsCms = (search, page = 1) => {
    return axiosInstance.get("/insurance-applications/cms/search", {
        params: {
            search,
            page,
        },
    });
};

export const searchHotelsCms = (search, page = 1) => {
    return axiosInstance.get("/hotels/cms/search", {
        params: {
            search,
            page,
        },
    });
};

export const searchHotelBookingsCms = (search, page = 1) => {
    return axiosInstance.get("/hotel-bookings/cms/search", {
        params: {
            search,
            page,
        },
    });
};

export const searchInsuranceDocumentRequirementsCms = (search, page = 1) => {
    return axiosInstance.get("/insurance-document-requirements/cms/search", {
        params: {
            search,
            page,
        },
    });
};

// DONE
export const searchUsersCms = (search, page = 1) => {
    return axiosInstance.get("/users/cms/search", {
        params: {
            search,
            page,
        },
    });
};


// BOOKING
export const getAllBookingsCms = (page = 1) => {
    return axiosInstance.get(`/getAllbookings?page=${page}`);
};

export const getHeliBookingDocuments = (bookingId, packageId) => {
    return axiosInstance.get(
        `/${bookingId}/heli-documents/${packageId}`
    );
};


export const updateBookingStatusCms = (bookingId, data) => {
    return axiosInstance.put(`/admin/bookings/${bookingId}/status`, data);
};


export const deleteBooking = (id) => {
    return axiosInstance.delete(`/bookings/${id}`);
};

export const createBookingCms = (data) => {
    return axiosInstance.post("/cms/bookings", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};


export const initiatePayment = (paymentData) => {
    return axiosInstance.post("/payments/initiate", paymentData);
};


// ROLES

export const getAllRoles = (page = 1) => {
    return axiosInstance.get(`/roles/active-role?page=${page}`);
};

export const getAllRolesCms = (page = 1) => {
    return axiosInstance.get(`/roles/cms?page=${page}`);
};

// Get single role
export const getRoleById = (id) => {
    return axiosInstance.get(`/roles/${id}`);
};

// Create role
export const createRole = (data) => {
    return axiosInstance.post(`/roles/store`, data);
};

// Update role
export const updateRole = (id, data) => {
    return axiosInstance.put(`/roles/${id}`, data);
};

// Change role status
export const changeRoleStatus = (id) => {
    return axiosInstance.put(`/roles/${id}/status`);
};

// Delete role
export const deleteRole = (id) => {
    return axiosInstance.delete(`/roles/${id}`);
};


// ==================== PERMISSION CRUD ====================

export const getAllPermissionsCms = (page = 1) => {
    return axiosInstance.get(`/permissions/cms?page=${page}`);
};

export const getAllPermissions = () => {
    return axiosInstance.get("/permissions");
};

export const getPermissionById = (id) => {
    return axiosInstance.get(`/permissions/${id}`);
};

export const createPermission = (data) => {
    return axiosInstance.post("/permissions/store", data);
};

export const updatePermission = (id, data) => {
    return axiosInstance.put(`/permissions/${id}`, data);
};

export const changePermissionStatus = (id) => {
    return axiosInstance.put(`/permissions/${id}/status`);
};

export const deletePermission = (id) => {
    return axiosInstance.delete(`/permissions/${id}`);
};

// ==================== ROLE PERMISSIONS ====================

export const getRolePermissions = (roleId) => {
    return axiosInstance.get(`/role-permissions/${roleId}`);
};

export const assignRolePermissions = (roleId, permissionIds) => {
    return axiosInstance.post(`/role-permissions/${roleId}/assign`, {
        permission_ids: permissionIds
    });
};

export const syncRolePermissions = (roleId, permissionIds) => {
    return axiosInstance.put(`/role-permissions/${roleId}/sync`, {
        permission_ids: permissionIds
    });
};

export const removeRolePermission = (roleId, permissionId) => {
    return axiosInstance.delete(`/role-permissions/${roleId}/${permissionId}`);
};

export const getPackagesByCategory = (categoryName) => {
    return axiosInstance.get(`/packageByCategory?category=${encodeURIComponent(categoryName)}`);
};

// USERS

export const getAllUsersCms = (page = 1, perPage) => {
    const params = { page };
    if (perPage) params.per_page = perPage;
    return axiosInstance.get("/users/cms", { params });
};

export const getActiveUsersCms = () => {
    return axiosInstance.get("/cms/users/active");
};

// Get single user
export const getUserById = (id) => {
    return axiosInstance.get(`user/show/${id}`);
};

// Create user
export const createUser = (data) => {
    return axiosInstance.post(`/users/store`, data);
};

// Update user
export const updateUser = (id, data) => {
    return axiosInstance.put(`/users/${id}`, data);
};

// Change status
export const changeUserStatus = (id) => {
    return axiosInstance.put(`/users/${id}/status`);
};

// Delete user
export const deleteUser = (id) => {
    return axiosInstance.delete(`/users/${id}`);
};

// CATEGORIES
export const getAllCategoriesCms = (page = 1) => {
    return axiosInstance.get(`/categories/cms?page=${page}`);
};

export const createCategory = (data) => {
    return axiosInstance.post("/categories", data);
};

export const updateCategory = (id, data) => {
    return axiosInstance.put(`/categories/${id}`, data);
};

export const changeCategoryStatus = (id) => {
    return axiosInstance.put(`/categories/${id}/status`);
};

export const deleteCategory = (id) => {
    return axiosInstance.delete(`/categories/${id}`);
};

export const getCategoryById = (id) => {
    return axiosInstance.get(`/categories/${id}`);
};


// PACKAGES
export const getAllPackagesCms = (page = 1) => {
    return axiosInstance.get(`/packages/cms?page=${page}`);
};

//ACTIVE PACKAGES
export const getPackages = () => {
    return axiosInstance.get(`/packages`);
};

export const createPackage = (data) => {
    return axiosInstance.post("/packages", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updatePackage = (id, data) => {
    data.append("_method", "PUT");

    return axiosInstance.post(`/packages/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changePackageStatus = (id) => {
    return axiosInstance.put(`/packages/${id}/status`);
};

export const deletePackage = (id) => {
    return axiosInstance.delete(`/packages/${id}`);
};

// PUBLIC PACKAGE SHOW
export const getPackageById = (id) => {
    return axiosInstance.get(`/packages/${id}`);
};


// VEHICLES
export const getAllVehiclesCms = (page = 1) => {
    return axiosInstance.get(`/vehicles/cms?page=${page}`);
};
// ACTIVE VEHICLE
export const getVehicles = () => {
    return axiosInstance.get('/vehicles');
};

export const createVehicle = (data) => {
    return axiosInstance.post("/vehicles", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateVehicle = (id, data) => {
    data.append("_method", "PUT");

    return axiosInstance.post(`/vehicles/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changeVehicleStatus = (id) => {
    return axiosInstance.put(`/vehicles/${id}/status`);
};

export const deleteVehicle = (id) => {
    return axiosInstance.delete(`/vehicles/${id}`);
};

// PUBLIC VEHICLE SHOW
export const getVehicleById = (id) => {
    return axiosInstance.get(`/vehicles/${id}`);
};

export const getTravelPurposes = () => {
    return axiosInstance.get('/travel-purposes');
};

export const getRouteVehicleSeats = (rentalRouteVehicleId, travelDate) => {
    return axiosInstance.get(`/rental-route-vehicles/${rentalRouteVehicleId}/seats`, {
        params: { travel_date: travelDate },
    });
};

export const getTravelPurposesCms = (page = 1, search = '', status = '') => {
    const params = { page };
    if (search) params.search = search;
    if (status) params.status = status;
    return axiosInstance.get('/travel-purposes/cms', { params });
};

export const createTravelPurpose = (data) => {
    return axiosInstance.post('/travel-purposes/store', data);
};

export const updateTravelPurpose = (id, data) => {
    return axiosInstance.put(`/travel-purposes/${id}`, data);
};

export const changeTravelPurposeStatus = (id, data) => {
    return axiosInstance.put(`/travel-purposes/${id}/status`, data);
};

export const deleteTravelPurpose = (id) => {
    return axiosInstance.delete(`/travel-purposes/${id}`);
};


// HELIS
export const getAllHelisCms = (page = 1) => {
    return axiosInstance.get(`/helis/cms?page=${page}`);
};

export const createHeli = (data) => {
    return axiosInstance.post("/helis", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateHeli = (id, data) => {
    data.append("_method", "PUT");

    return axiosInstance.post(`/helis/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changeHeliStatus = (id) => {
    return axiosInstance.put(`/helis/${id}/status`);
};

export const deleteHeli = (id) => {
    return axiosInstance.delete(`/helis/${id}`);
};

// PUBLIC HELI SHOW
export const getHeliById = (id) => {
    return axiosInstance.get(`/helis/${id}`);
};


// INCLUSIONS
export const getAllInclusionsCms = (page = 1) => {
    return axiosInstance.get(`/inclusions/cms?page=${page}`);
};

export const createInclusion = (packageId, data) => {
    return axiosInstance.post(`/inclusions/packages/${packageId}`, data);
};

export const updateInclusion = (id, data) => {
    return axiosInstance.put(`/inclusions/${id}`, data);
};

export const deleteInclusion = (id) => {
    return axiosInstance.delete(`/inclusions/${id}`);
};

// PUBLIC PACKAGE INCLUSIONS
export const getPackageInclusions = (packageId) => {
    return axiosInstance.get(`/packages/${packageId}/inclusions`);
};


// EXCLUSION
export const getAllExclusionsCms = (page = 1) => {
    return axiosInstance.get(`/exclusions/cms?page=${page}`);
};

export const createExclusion = (packageId, data) => {
    return axiosInstance.post(`/exclusions/packages/${packageId}`, data);
};

export const updateExclusion = (id, data) => {
    return axiosInstance.put(`/exclusions/${id}`, data);
};

export const deleteExclusion = (id) => {
    return axiosInstance.delete(`/exclusions/${id}`);
};

// PUBLIC PACKAGE EXCLUSIONS
export const getPackageExclusions = (packageId) => {
    return axiosInstance.get(`/packages/${packageId}/exclusions`);
};


// RESTRICTIONS
export const getAllRestrictionsCms = (page = 1) => {
    return axiosInstance.get(`/restrictions/cms?page=${page}`);
};

export const createRestriction = (packageId, data) => {
    return axiosInstance.post(`/restrictions/packages/${packageId}`, data);
};

export const updateRestriction = (id, data) => {
    return axiosInstance.put(`/restrictions/${id}`, data);
};

export const deleteRestriction = (id) => {
    return axiosInstance.delete(`/restrictions/${id}`);
};

// PUBLIC PACKAGE RESTRICTIONS
export const getPackageRestrictions = (packageId) => {
    return axiosInstance.get(`/packages/${packageId}/restrictions`);
};


// WHAT TO BRING
export const getAllWhatToBringCms = (page = 1) => {
    return axiosInstance.get(`/what-to-bring/cms?page=${page}`);
};

export const createWhatToBring = (packageId, data) => {
    return axiosInstance.post(`/what-to-bring/packages/${packageId}`, data);
};

export const updateWhatToBring = (id, data) => {
    return axiosInstance.put(`/what-to-bring/${id}`, data);
};

export const deleteWhatToBring = (id) => {
    return axiosInstance.delete(`/what-to-bring/${id}`);
};

// PUBLIC PACKAGE WHAT TO BRING
export const getPackageWhatToBring = (packageId) => {
    return axiosInstance.get(`/packages/${packageId}/what-to-bring`);
};


// FAQ
export const getAllFaqsCms = (page = 1) => {
    return axiosInstance.get(`/faqs/cms?page=${page}`);
};

export const createFaq = (packageId, data) => {
    return axiosInstance.post(
        `/faqs/packages/${packageId}`,
        data
    );
};

export const updateFaq = (id, data) => {
    return axiosInstance.put(
        `/faqs/${id}`,
        data
    );
};

export const deleteFaq = (id) => {
    return axiosInstance.delete(`/faqs/${id}`);
};

// PUBLIC PACKAGE FAQS
export const getPackageFaqs = (packageId) => {
    return axiosInstance.get(`/packages/${packageId}/faqs`);
};


// PRICING TIERS
export const getAllPricingTiersCms = (page = 1) => {
    return axiosInstance.get(`/pricing-tiers/cms?page=${page}`);
};

export const createPricingTier = (packageId, data) => {
    return axiosInstance.post(
        `/pricing-tiers/packages/${packageId}`,
        data
    );
};

export const updatePricingTier = (id, data) => {
    return axiosInstance.put(
        `/pricing-tiers/${id}`,
        data
    );
};

export const deletePricingTier = (id) => {
    return axiosInstance.delete(`/pricing-tiers/${id}`);
};

// PUBLIC PACKAGE PRICING TIERS
export const getPackagePricingTiers = (packageId) => {
    return axiosInstance.get(`/packages/${packageId}/pricing-tiers`);
};


// ITINERAIES
export const getAllItinerariesCms = (page = 1) => {
    return axiosInstance.get(`/itineraries/cms?page=${page}`);
};

export const createItineraries = (packageId, data) => {
    return axiosInstance.post(
        `/itineraries/packages/${packageId}`,
        data
    );
};

export const updateItinerary = (id, data) => {
    return axiosInstance.put(`/itineraries/${id}`, data);
};

export const deleteItinerary = (id) => {
    return axiosInstance.delete(`/itineraries/${id}`);
};

// PUBLIC PACKAGE ITINERARIES
export const getPackageItineraries = (packageId) => {
    return axiosInstance.get(`/packages/${packageId}/itineraries`);
};


// ==============================
// PACKAGE HIGHLIGHTS
// ==============================

export const getAllHighlightsCms = (page = 1) => {
    return axiosInstance.get(`/highlights/cms?page=${page}`);
};

export const createHighlight = (packageId, data) => {
    return axiosInstance.post(`/highlights/packages/${packageId}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateHighlight = (id, data) => {
    data.append("_method", "PUT");

    return axiosInstance.post(`/highlights/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const deleteHighlight = (id) => {
    return axiosInstance.delete(`/highlights/${id}`);
};

// PUBLIC PACKAGE HIGHLIGHTS
export const getPackageHighlights = (packageId) => {
    return axiosInstance.get(`/packages/${packageId}/highlights`);
};


// ==============================
// COUNTRIES
// ==============================

export const getCountriesCms = (page = 1) => {
    return axiosInstance.get(`/countries/cms?page=${page}`);
};


export const getAllCountries = () => {
    return axiosInstance.get("/countries/cms");
};

export const createCountry = (data) => {
    return axiosInstance.post("/countries/store", data);
};

export const updateCountry = (id, data) => {
    return axiosInstance.put(`/countries/${id}`, data);
};

export const deleteCountry = (id) => {
    return axiosInstance.delete(`/countries/${id}`);
};

export const changeCountryStatus = (id) => {
    return axiosInstance.put(`/countries/${id}/status`);
};


// PERMIT TIER
export const getAllPermitFeeTiersCms = (page = 1) => {
    return axiosInstance.get(
        `/permit-fee-tiers/cms?page=${page}`
    );
};

export const createPermitFeeTiers = (data) => {
    return axiosInstance.post(
        "/permit-fee-tiers/store",
        data
    );
};

export const updatePermitFeeTier = (id, data) => {
    return axiosInstance.put(
        `/permit-fee-tiers/update/${id}`,
        data
    );
};

export const changePermitFeeTierStatus = (id) => {
    return axiosInstance.put(
        `/permit-fee-tiers/${id}/status`
    );
};

export const deletePermitFeeTier = (id) => {
    return axiosInstance.delete(
        `/permit-fee-tiers/${id}`
    );
};


// ================= WORK PERMITS =================

// Get all work permit applications for CMS
export const getAllWorkPermitsCms = (page = 1) => {
    return axiosInstance.get(`/work-permits/cms?page=${page}`);
};

// Get single work permit
export const getWorkPermitById = (id) => {
    return axiosInstance.get(`/work-permits/${id}`);
};

// Change work permit status
export const changeWorkPermitStatus = (id, data) => {
    return axiosInstance.put(`/work-permits/${id}/status`, data);
};


// ================= DOCUMENTS =================

// Get documents of a work permit
export const getWorkPermitDocuments = (workPermitId) => {
    return axiosInstance.get(
        `/work-permits/${workPermitId}/documents`
    );
};

// Verify document

export const verifyWorkPermitDocument = (documentId, isVerified) => {
    return axiosInstance.put(
        `/work-permits/documents/${documentId}/verify`,
        {
            is_verified: isVerified,
        }
    );
};


// ================= PAYMENTS =================

export const createWorkPermitPayment = (
    workPermitId,
    formData
) => {
    return axiosInstance.post(
        `/work-permits/${workPermitId}/payments/store`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};

export const changeWorkPermitPaymentStatus = (
    workPermitId,
    paymentId,
    status
) => {
    return axiosInstance.put(
        `/work-permits/${workPermitId}/payments/${paymentId}/status`,
        {
            status: status,
        }
    );
};

// Get payments of a work permit
export const getWorkPermitPayments = (workPermitId) => {
    return axiosInstance.get(
        `/work-permits/${workPermitId}/payments`
    );
};

// Verify payment
export const verifyWorkPermitPayment = (id, data) => {
    return axiosInstance.put(
        `/work-permits/payments/${id}/verify`,
        data
    );
};


// ================= STATUS HISTORY =================

// Get status history
export const getWorkPermitStatusHistory = (workPermitId) => {
    return axiosInstance.get(
        `/work-permits/${workPermitId}/status-history`
    );
};

// PUBLIC COUNTRY SHOW
export const getCountryById = (id) => {
    return axiosInstance.get(`/countries/${id}`);
};

// PUBLIC COUNTRY PERMIT FEE TIERS
export const getCountryPermitFeeTiers = (countryId) => {
    return axiosInstance.get(`/countries/${countryId}/permit-fee-tiers`);
};

// WORKPERMIT DOCUMENT
export const getAllPermitDocumentRequirementsCms = (page = 1) => {
    return axiosInstance.get(
        `/permit-document-requirements/cms?page=${page}`
    );
};


// Create multiple requirements
export const createPermitDocumentRequirements = (data) => {
    return axiosInstance.post(
        `/permit-document-requirements/store`,
        data
    );
};


export const updatePermitDocumentRequirement = (id, data) => {
    return axiosInstance.put(
        `/permit-document-requirements/${id}`,
        data
    );
};


export const changePermitDocumentRequirementStatus = (id) => {
    return axiosInstance.patch(
        `/permit-document-requirements/${id}/status`
    );
};


export const deletePermitDocumentRequirement = (id) => {
    return axiosInstance.delete(
        `/permit-document-requirements/${id}`
    );
};

// WORKPERMIT INFORMATION
export const getAllWorkPermitInformationCms = (page = 1) => {
    return axiosInstance.get(
        `/work-permit-information/cms?page=${page}`
    );
};

export const createWorkPermitInformation = (data) => {
    return axiosInstance.post(
        `/work-permit-information/store`,
        data
    );
};

export const updateWorkPermitInformation = (id, data) => {
    return axiosInstance.put(
        `/work-permit-information/${id}`,
        data
    );
};

export const changeWorkPermitInformationStatus = (id) => {
    return axiosInstance.patch(
        `/work-permit-information/${id}/status`
    );
};

export const deleteWorkPermitInformation = (id) => {
    return axiosInstance.delete(
        `/work-permit-information/${id}`
    );
};


// ============================================
// WORK PERMIT HIGHLIGHTS
// ============================================

// Get all work permit highlights for CMS
export const getAllWorkPermitHighlightsCms = (page = 1) => {
    return axiosInstance.get(
        `/work-permit-highlights/cms?page=${page}`
    );
};

// Get work permit highlights by country ID
export const getWorkPermitHighlightByCountry = (countryId) => {
    return axiosInstance.get(
        `/work-permit-highlights/country/${countryId}`
    );
};

// Create work permit highlights
// FormData with Cloudinary image
export const createWorkPermitHighlight = (formData) => {
    return axiosInstance.post(
        `/work-permit-highlights/store`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};

// Update work permit highlights by country ID
// FormData with optional new image
export const updateWorkPermitHighlight = (countryId, formData) => {
    return axiosInstance.post(
        `/work-permit-highlights/${countryId}/update`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};

// Delete work permit highlights by country ID
export const deleteWorkPermitHighlight = (countryId) => {
    return axiosInstance.delete(
        `/work-permit-highlights/${countryId}`
    );
};


// VISA SERVICES
// ================= VISA APPLICATIONS =================


// Get all visa applications for CMS
export const getAllVisaApplicationsCms = (page = 1) => {
    return axiosInstance.get(
        `/visa-applications/cms?page=${page}`
    );
};


// Get single visa application
export const getVisaApplicationById = (id) => {
    return axiosInstance.get(
        `/visa-applications/show/${id}`
    );
};


// Change visa application status
export const changeVisaApplicationStatus = (id, data) => {
    return axiosInstance.patch(
        `/visa-applications/${id}/status`,
        data
    );
};


// ================= VISA VOUCHER =================


// Upload voucher / receipt
// FormData is created in VisaApplicationIndex.jsx
export const uploadVisaApplicationVoucher = (
    applicationId,
    formData
) => {
    return axiosInstance.post(
        `/visa-applications/${applicationId}/voucher`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};


// ================= VISA DOCUMENTS =================


// Verify / unverify visa document
export const verifyVisaDocument = (
    documentId,
    data
) => {
    return axiosInstance.patch(
        `/visa-documents/${documentId}/verify`,
        data
    );
};

// VISA CATEGORY
// ============================================
// VISA CATEGORIES
// ============================================

export const getVisaApplicantsByApplicationId = (applicationId) => {
    return axiosInstance.get(`/visa-applications/${applicationId}/applicants`);
};

export const getAllVisaCategoriesCms = (page = 1) => {
    return axiosInstance.get(
        `/visa-categories/cms?page=${page}`
    );
};

export const getVisaCategoriesByCountry = (countryId) => {
    return axiosInstance.get(
        `/visa-categories/country/${countryId}`
    );
};

export const getVisaCategoryById = (id) => {
    return axiosInstance.get(
        `/visa-categories/show/${id}`
    );
};

export const createVisaCategories = (formData) => {
    return axiosInstance.post(
        "/visa-categories/store",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};

export const updateVisaCategory = (id, formData) => {
    // Append _method directly to the FormData object, matching your vehicle function
    formData.append("_method", "PUT");

    return axiosInstance.post(
        `/visa-categories/update/${id}`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};

export const changeVisaCategoryStatus = (id, status) => {
    return axiosInstance.patch(
        `/visa-categories/${id}/status`,
        {
            status,
        }
    );
};

export const deleteVisaCategory = (id) => {
    return axiosInstance.delete(
        `/visa-categories/delete/${id}`
    );
};

// ============================================
// VISA PRICING TIERS
// ============================================

export const getAllVisaPricingTiersCms = (page = 1) => {
    return axiosInstance.get(
        `/visa-pricing-tiers/cms?page=${page}`
    );
};

export const getVisaPricingTierById = (id) => {
    return axiosInstance.get(
        `/visa-pricing-tiers/show/${id}`
    );
};

export const createVisaPricingTiers = (data) => {
    return axiosInstance.post(
        "/visa-pricing-tiers/store",
        data
    );
};

export const updateVisaPricingTier = (id, data) => {
    return axiosInstance.put(
        `/visa-pricing-tiers/update/${id}`,
        data
    );
};

export const changeVisaPricingTierStatus = (
    id,
    status
) => {
    return axiosInstance.patch(
        `/visa-pricing-tiers/${id}/status`,
        {
            status,
        }
    );
};

export const deleteVisaPricingTier = (id) => {
    return axiosInstance.delete(
        `/visa-pricing-tiers/delete/${id}`
    );
};


// ================================
// VISA DOCUMENT REQUIREMENTS
// ================================

// CMS - paginated document requirements
export const getVisaDocumentRequirementsCms = (page = 1) => {
    return axiosInstance.get(
        `/visa-document-requirements/cms?page=${page}`
    );
};

// Get single document requirement
export const getVisaDocumentRequirementById = (id) => {
    return axiosInstance.get(
        `/visa-document-requirements/show/${id}`
    );
};

// Create multiple document requirements
export const createVisaDocumentRequirements = (data) => {
    return axiosInstance.post(
        `/visa-document-requirements/store`,
        data
    );
};

// Update document requirement
export const updateVisaDocumentRequirement = (id, data) => {
    return axiosInstance.put(
        `/visa-document-requirements/update/${id}`,
        data
    );
};

// Change ACTIVE / INACTIVE
export const changeVisaDocumentRequirementStatus = (
    id,
    status
) => {
    return axiosInstance.patch(
        `/visa-document-requirements/${id}/status`,
        { status }
    );
};

// Delete
export const deleteVisaDocumentRequirement = (id) => {
    return axiosInstance.delete(
        `/visa-document-requirements/delete/${id}`
    );
};


// ==========================================
// VISA INFORMATION
// ==========================================

// CMS - paginated visa information
export const getVisaInformationCms = (page = 1) => {
    return axiosInstance.get(
        `/visa-information/cms?page=${page}`
    );
};

// Get single visa information
export const getVisaInformationById = (id) => {
    return axiosInstance.get(
        `/visa-information/show/${id}`
    );
};

// Create multiple visa information items
export const createVisaInformation = (data) => {
    return axiosInstance.post(
        `/visa-information/store`,
        data
    );
};

// Update visa information
export const updateVisaInformation = (id, data) => {
    return axiosInstance.put(
        `/visa-information/update/${id}`,
        data
    );
};

// Change status
export const changeVisaInformationStatus = (
    id,
    status
) => {
    return axiosInstance.patch(
        `/visa-information/${id}/status`,
        { status }
    );
};

// Delete
export const deleteVisaInformation = (id) => {
    return axiosInstance.delete(
        `/visa-information/delete/${id}`
    );
};


// ============================================
// PUBLIC ACTIVE VISA CATEGORIES
// ============================================

export const getVisaCategories = () => {
    return axiosInstance.get(
        "/visa-categories"
    );
};


// ============================================
// COUNTRIES PUBLIC
// ============================================

export const getCountries = () => {
    return axiosInstance.get("/countries");
};



/* =========================================================
   INSURANCE APPLICATION CMS
========================================================= */

export const getAllInsuranceApplicationsCms = (page = 1) => {
    return axiosInstance.get(
        `/insurance-applications/cms?page=${page}`
    );
};

export const getInsuranceApplicationById = (id) => {
    return axiosInstance.get(
        `/insurance-applications/show/${id}`
    );
};

export const getInsuranceApplicantsByApplicationId = (id) => {
    return axiosInstance.get(
        `/insurance-applications/${id}/applicants`
    );
};

export const uploadInsuranceApplicationVoucher = (
    id,
    formData
) => {
    return axiosInstance.post(
        `/insurance-applications/${id}/voucher`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};

export const changeInsuranceApplicationStatus = (id, data) => {
    return axiosInstance.put(`/insurance-applications/${id}/status`, data);
};


/* =========================================================
   INSURANCE DOCUMENT
========================================================= */

export const verifyInsuranceDocument = (
    id,
    data
) => {
    return axiosInstance.patch(
        `/insurance-documents/${id}/verify`,
        data
    );
};

// =========================================================
// INSURANCE PLAN CMS
// =========================================================

// GET ALL INSURANCE PLANS - CMS
export const getAllInsurancePlansCms = (page = 1) => {
    return axiosInstance.get(
        `/insurance-plans/cms?page=${page}`
    );
};


// CREATE INSURANCE PLAN
export const createInsurancePlan = (formData) => {
    return axiosInstance.post(
        "/insurance-plans/store",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};


// UPDATE INSURANCE PLAN
export const updateInsurancePlan = (id, formData) => {
    formData.append("_method", "PUT");

    return axiosInstance.post(
        `/insurance-plans/update/${id}`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};


// CHANGE INSURANCE PLAN STATUS
export const changeInsurancePlanStatus = (id) => {
    return axiosInstance.patch(
        `/insurance-plans/${id}/status`
    );
};

// DELETE INSURANCE PLAN
export const deleteInsurancePlan = (id) => {
    return axiosInstance.delete(
        `/insurance-plans/delete/${id}`
    );
};

// =========================================================
// INSURANCE DOCUMENT REQUIREMENTS CMS
// =========================================================

export const getInsuranceDocumentRequirementsCms = (
    page = 1
) => {
    return axiosInstance.get(
        `/insurance-document-requirements/cms?page=${page}`
    );
};

export const getInsuranceDocumentRequirementById = (
    id
) => {
    return axiosInstance.get(
        `/insurance-document-requirements/show/${id}`
    );
};

export const createInsuranceDocumentRequirements = (
    data
) => {
    return axiosInstance.post(
        "/insurance-document-requirements/store",
        data
    );
};

export const updateInsuranceDocumentRequirement = (
    id,
    data
) => {
    return axiosInstance.put(
        `/insurance-document-requirements/update/${id}`,
        data
    );
};

export const changeInsuranceDocumentRequirementStatus = (
    id
) => {
    return axiosInstance.patch(
        `/insurance-document-requirements/${id}/status`
    );
};

export const deleteInsuranceDocumentRequirement = (
    id
) => {
    return axiosInstance.delete(
        `/insurance-document-requirements/delete/${id}`
    );
};


// =========================================================
// INSURANCE PLAN DROPDOWN
// =========================================================

export const getInsurancePlans = () => {
    return axiosInstance.get(
        "/insurance-plans"
    );
};

// =========================================================
// INSURANCE INFORMATION CMS
// =========================================================

export const getInsuranceInformationCms = (
    page = 1
) => {
    return axiosInstance.get(
        `/insurance-information/cms?page=${page}`
    );
};


export const getInsuranceInformationById = (
    id
) => {
    return axiosInstance.get(
        `/insurance-information/show/${id}`
    );
};


export const createInsuranceInformation = (
    data
) => {
    return axiosInstance.post(
        "/insurance-information/store",
        data
    );
};


export const updateInsuranceInformation = (
    id,
    data
) => {
    return axiosInstance.put(
        `/insurance-information/update/${id}`,
        data
    );
};


/*
 * STATUS:
 * backend only receives ID
 */
export const changeInsuranceInformationStatus = (
    id
) => {
    return axiosInstance.patch(
        `/insurance-information/${id}/status`
    );
};


export const deleteInsuranceInformation = (
    id
) => {
    return axiosInstance.delete(
        `/insurance-information/delete/${id}`
    );
};

// =========================================================
// INSURANCE DYNAMIC FIELDS CMS
// =========================================================

export const getInsuranceDynamicFieldsCms = (
    page = 1
) => {
    return axiosInstance.get(
        `/insurance-dynamic-fields/cms?page=${page}`
    );
};


export const getInsuranceDynamicFieldById = (
    id
) => {
    return axiosInstance.get(
        `/insurance-dynamic-fields/show/${id}`
    );
};


export const createInsuranceDynamicFields = (
    data
) => {
    return axiosInstance.post(
        "/insurance-dynamic-fields/store",
        data
    );
};


export const updateInsuranceDynamicField = (
    id,
    data
) => {
    return axiosInstance.put(
        `/insurance-dynamic-fields/update/${id}`,
        data
    );
};


/*
 * STATUS — ID ONLY
 */
export const changeInsuranceDynamicFieldStatus = (
    id
) => {
    return axiosInstance.patch(
        `/insurance-dynamic-fields/${id}/status`
    );
};


export const deleteInsuranceDynamicField = (
    id
) => {
    return axiosInstance.delete(
        `/insurance-dynamic-fields/delete/${id}`
    );
};

// =========================================================
// INSURANCE PRICING TIERS CMS
// =========================================================


// GET ALL CMS PRICING TIERS
export const getAllInsurancePricingTiersCms = (
    page = 1
) => {
    return axiosInstance.get(
        `/insurance-pricing-tiers/cms?page=${page}`
    );
};


// CREATE PRICING TIERS
export const createInsurancePricingTiers = (
    data
) => {
    return axiosInstance.post(
        "/insurance-pricing-tiers/store",
        data
    );
};


// UPDATE PRICING TIER
export const updateInsurancePricingTier = (
    id,
    data
) => {
    return axiosInstance.put(
        `/insurance-pricing-tiers/update/${id}`,
        data
    );
};


// CHANGE STATUS
// ID ONLY — NO DATA
export const changeInsurancePricingTierStatus = (
    id
) => {
    return axiosInstance.patch(
        `/insurance-pricing-tiers/${id}/status`
    );
};


// DELETE PRICING TIER
export const deleteInsurancePricingTier = (
    id
) => {
    return axiosInstance.delete(
        `/insurance-pricing-tiers/delete/${id}`
    );
};

// ==================== HOTELS ====================

// Public active hotels - useful for dropdowns
export const getHotels = () => {
    return axiosInstance.get("/hotels");
};

// ==================== HOTELS CMS ====================

export const getHotelsCms = (page = 1) => {
    return axiosInstance.get(`/hotels/cms?page=${page}`);
};

export const createHotel = (data) => {
    return axiosInstance.post("/hotels/store", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateHotel = (id, data) => {
    data.append("_method", "PUT");

    return axiosInstance.post(`/hotels/update/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changeHotelStatus = (id) => {
    return axiosInstance.patch(`/hotels/${id}/status`);
};

export const deleteHotel = (id) => {
    return axiosInstance.delete(`/hotels/delete/${id}`);
};


// ==================== HOTEL PRICING TIERS ====================

export const getHotelPricingTiersCms = (page = 1) => {
    return axiosInstance.get(`/hotel-pricing-tiers/cms?page=${page}`);
};

export const createHotelPricingTiers = (data) => {
    return axiosInstance.post("/hotel-pricing-tiers/store", data);
};

export const updateHotelPricingTier = (id, data) => {
    return axiosInstance.put(`/hotel-pricing-tiers/update/${id}`, data);
};

export const changeHotelPricingTierStatus = (id) => {
    return axiosInstance.patch(`/hotel-pricing-tiers/${id}/status`);
};

export const deleteHotelPricingTier = (id) => {
    return axiosInstance.delete(`/hotel-pricing-tiers/delete/${id}`);
};


// ==================== HOTEL BOOKINGS ====================

export const getAllHotelBookingsCms = (page = 1) => {
    return axiosInstance.get(`/hotel-bookings/cms?page=${page}`);
};

export const getHotelBookingByIdCms = (id) => {
    return axiosInstance.get(`/hotel-bookings/show/${id}`);
};

export const changeHotelBookingStatusCms = (id, data) => {
    return axiosInstance.patch(`/hotel-bookings/${id}/status`, data);
};

// ==================== HOTEL INFORMATION ====================

export const getHotelInformationCms = (page = 1) => {
    return axiosInstance.get(`/hotel-information/cms?page=${page}`);
};

export const createHotelInformation = (data) => {
    return axiosInstance.post("/hotel-information/store", data);
};

export const updateHotelInformation = (id, data) => {
    return axiosInstance.put(`/hotel-information/update/${id}`, data);
};

export const changeHotelInformationStatus = (id) => {
    return axiosInstance.patch(`/hotel-information/${id}/status`);
};

export const deleteHotelInformation = (id) => {
    return axiosInstance.delete(`/hotel-information/delete/${id}`);
};

// ==================== HOTEL POLICIES ====================

export const getHotelPoliciesCms = (page = 1) => {
    return axiosInstance.get(`/hotel-policies/cms?page=${page}`);
};

export const createHotelPolicies = (data) => {
    return axiosInstance.post("/hotel-policies/store", data);
};

export const updateHotelPolicy = (id, data) => {
    return axiosInstance.put(`/hotel-policies/update/${id}`, data);
};

export const changeHotelPolicyStatus = (id) => {
    return axiosInstance.patch(`/hotel-policies/${id}/status`);
};

export const deleteHotelPolicy = (id) => {
    return axiosInstance.delete(`/hotel-policies/delete/${id}`);
};

// ==================== HOTEL TESTIMONIALS ====================

export const getHotelTestimonialsCms = (page = 1) => {
    return axiosInstance.get(`/hotel-testimonials/cms?page=${page}`);
};

export const createHotelTestimonials = (data) => {
    return axiosInstance.post("/hotel-testimonials/store", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateHotelTestimonial = (id, data) => {
    return axiosInstance.post(`/hotel-testimonials/update/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changeHotelTestimonialStatus = (id) => {
    return axiosInstance.patch(`/hotel-testimonials/${id}/status`);
};

export const deleteHotelTestimonial = (id) => {
    return axiosInstance.delete(`/hotel-testimonials/delete/${id}`);
};

// ==================== HOTEL FAQS ====================

export const getHotelFaqsCms = (page = 1) => {
    return axiosInstance.get(`/hotel-faqs/cms?page=${page}`);
};

export const createHotelFaqs = (data) => {
    return axiosInstance.post("/hotel-faqs/store", data);
};

export const updateHotelFaq = (id, data) => {
    return axiosInstance.put(`/hotel-faqs/update/${id}`, data);
};

export const changeHotelFaqStatus = (id) => {
    return axiosInstance.patch(`/hotel-faqs/${id}/status`);
};

export const deleteHotelFaq = (id) => {
    return axiosInstance.delete(`/hotel-faqs/delete/${id}`);
};

// ==================== DOCUMENT CMS APIs ====================

export const getAllDocumentsCms = (page = 1) => {
    return axiosInstance.get(`/documents/cms/all?page=${page}`);
};

export const getDocumentCmsById = (id) => {
    return axiosInstance.get(`/documents/cms/${id}`);
};

export const createDocumentCms = (formData) => {
    return axiosInstance.post("/documents/store", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateDocumentCms = (id, formData) => {
    return axiosInstance.post(`/documents/${id}/update`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateDocumentStatusCms = (id, status) => {
    return axiosInstance.put(`/documents/${id}/status`, {
        status: status,
    });
};

export const deleteDocumentCms = (id) => {
    return axiosInstance.delete(`/documents/${id}`);
};

// ==================== TRAVEL GUIDE CMS ====================

export const getAllTravelGuidesCms = (page = 1) => {
    return axiosInstance.get(`/travel-guides/cms?page=${page}`);
};

export const getTravelGuideCmsById = (id) => {
    return axiosInstance.get(`/travel-guides/cms/${id}`);
};

export const createTravelGuideCms = (data) => {
    return axiosInstance.post("/travel-guides/store", data);
};

export const updateTravelGuideCms = (id, data) => {
    return axiosInstance.put(`/travel-guides/${id}`, data);
};

export const updateTravelGuideStatusCms = (id, status) => {
    return axiosInstance.put(`/travel-guides/${id}/status`, {
        status,
    });
};

export const deleteTravelGuideCms = (id) => {
    return axiosInstance.delete(`/travel-guides/${id}`);
};


// ==================== PACKAGE TESTIMONIAL CMS ====================

export const getPackageTestimonialsCms = (packageId, page = 1) => {
    return axiosInstance.get(`/package-testimonials/cms/${packageId}?page=${page}`);
};

export const getPublicPackageTestimonials = (packageId, page = 1) => {
    return axiosInstance.get(`/package-public-testimonials/${packageId}?page=${page}`);
};

export const createPackageTestimonials = (formData) => {
    return axiosInstance.post(`/package-testimonials/store`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updatePackageTestimonial = (id, formData) => {
    return axiosInstance.post(`/package-testimonials/${id}/update`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changePackageTestimonialStatus = (id) => {
    return axiosInstance.put(`/package-testimonials/${id}/status`);
};

export const deletePackageTestimonial = (id) => {
    return axiosInstance.delete(`/package-testimonials/${id}`);
};


// ==================== PACKAGE GALLERY CMS ====================

export const getPackageGalleryCms = (packageId, page = 1) => {
    return axiosInstance.get(`/package-gallery/cms/${packageId}?page=${page}`);
};

export const getPublicPackageGallery = (packageId, page = 1) => {
    return axiosInstance.get(`/package-public-gallery/${packageId}?page=${page}`);
};

export const createPackageGallery = (formData) => {
    return axiosInstance.post(`/package-gallery/store`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updatePackageGallery = (id, formData) => {
    return axiosInstance.post(`/package-gallery/${id}/update`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changePackageGalleryStatus = (id) => {
    return axiosInstance.put(`/package-gallery/${id}/status`);
};

export const deletePackageGallery = (id) => {
    return axiosInstance.delete(`/package-gallery/${id}`);
};

// ==================== PACKAGE POLICY CMS ====================

export const getPackagePoliciesCms = (packageId, page = 1) => {
    return axiosInstance.get(`/package-policies/cms/${packageId}?page=${page}`);
};

export const getPublicPackagePolicies = (packageId, page = 1) => {
    return axiosInstance.get(`/package-public-policies/${packageId}?page=${page}`);
};

export const createPackagePolicies = (data) => {
    return axiosInstance.post(`/package-policies/store`, data);
};

export const updatePackagePolicy = (id, data) => {
    return axiosInstance.put(`/package-policies/${id}`, data);
};

export const changePackagePolicyStatus = (id) => {
    return axiosInstance.put(`/package-policies/${id}/status`);
};

export const deletePackagePolicy = (id) => {
    return axiosInstance.delete(`/package-policies/${id}`);
};

// DASHBOARD PAGES IMAGE
export const getPagesCms = (page = 1) => {
    return axiosInstance.get(`/pages/cms?page=${page}`);
};

export const createPage = (formData) => {
    return axiosInstance.post("/pages/store", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updatePage = (id, formData) => {
    return axiosInstance.post(`/pages/${id}/update`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changePageStatus = (id) => {
    return axiosInstance.put(`/pages/${id}/status`);
};

export const deletePage = (id) => {
    return axiosInstance.delete(`/pages/${id}`);
};


// GALLERY
export const getGalleriesCms = (page = 1) => {
    return axiosInstance.get(`/galleries/cms?page=${page}`);
};

export const createGallery = (formData) => {
    return axiosInstance.post("/galleries/store", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateGallery = (id, formData) => {
    return axiosInstance.post(`/galleries/${id}/update`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changeGalleryStatus = (id) => {
    return axiosInstance.put(`/galleries/${id}/status`);
};

export const deleteGallery = (id) => {
    return axiosInstance.delete(`/galleries/${id}`);
};

export const getBlogsCms = (page = 1) => axiosInstance.get(`/blogs/cms?page=${page}`);

export const createBlog = (data) =>
    axiosInstance.post("/blogs/store", data, {
        headers: { "Content-Type": "multipart/form-data" },
    });

// Your route is already POST /blogs/{id}/update, so no _method override is needed
export const updateBlog = (id, data) =>
    axiosInstance.post(`/blogs/${id}/update`, data, {
        headers: { "Content-Type": "multipart/form-data" },
    });

export const changeBlogStatus = (id) => axiosInstance.put(`/blogs/${id}/status`);

export const deleteBlog = (id) => axiosInstance.delete(`/blogs/${id}`);

// Active categories (public route)
export const getActiveCategories = () => axiosInstance.get("/categories");

// PAGE TESTIMONIALS
export const getPageTestimonialsCms = (page = 1) => {
    return axiosInstance.get(`/page-testimonials/cms?page=${page}`);
};

export const getPageTestimonialsByPage = (pageName) => {
    return axiosInstance.get(`/page-testimonials/page/${pageName}`);
};

export const createPageTestimonials = (formData) => {
    return axiosInstance.post("/page-testimonials/store", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

export const updatePageTestimonial = (id, formData) => {
    return axiosInstance.post(`/page-testimonials/${id}/update`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

export const changePageTestimonialStatus = (id) => {
    return axiosInstance.put(`/page-testimonials/${id}/status`);
};

export const deletePageTestimonial = (id) => {
    return axiosInstance.delete(`/page-testimonials/${id}`);
};