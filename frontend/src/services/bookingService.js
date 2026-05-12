import api from './api';
import mockPaymentService from './mockPaymentService';

// Set to true to use mock payments, false for real MPESA
const USE_MOCK_PAYMENTS = true;

export const bookingService = {
  createBooking: async (bookingData) => {
    const res = await api.post('/bookings/', bookingData);
    return res.data;
  },

  getMyBookings: async () => {
    const res = await api.get('/bookings/my/');
    return res.data;
  },

  getBookingById: async (id) => {
    const res = await api.get(`/bookings/${id}/`);
    return res.data;
  },

  initiatePayment: async (bookingId, phone) => {
    if (USE_MOCK_PAYMENTS) {
      return mockPaymentService.initiatePayment(bookingId, phone);
    }
    const res = await api.post(`/bookings/${bookingId}/pay/`, { phone });
    return res.data;
  },

  confirmPayment: async (bookingId, pin) => {
    if (USE_MOCK_PAYMENTS) {
      return mockPaymentService.confirmPayment(bookingId, pin);
    }
    const res = await api.post(`/bookings/${bookingId}/confirm-pay/`, { pin });
    return res.data;
  },

  checkPaymentStatus: async (bookingId) => {
    if (USE_MOCK_PAYMENTS) {
      return mockPaymentService.checkPaymentStatus(bookingId);
    }
    const res = await api.get(`/bookings/${bookingId}/payment-status/`);
    return res.data;
  },

  rateGuide: async (bookingId, rating, review) => {
    const res = await api.post(`/bookings/${bookingId}/rate/`, { rating, review });
    return res.data;
  },

  // Utility for testing
  setMockPayments: (enabled) => {
    USE_MOCK_PAYMENTS = enabled;
  },
};

export const listingService = {
  getAll: async (params = {}) => {
    const res = await api.get('/listings/', { params });
    return res.data;
  },

  getById: async (id) => {
    const res = await api.get(`/listings/${id}/`);
    return res.data;
  },

  create: async (data) => {
    const res = await api.post('/listings/', data);
    return res.data;
  },

  update: async (id, data) => {
    const res = await api.put(`/listings/${id}/`, data);
    return res.data;
  },

  delete: async (id) => {
    const res = await api.delete(`/listings/${id}/`);
    return res.data;
  },

  getMyListings: async () => {
    const res = await api.get('/listings/mine/');
    return res.data;
  }
};

export const verificationService = {
  uploadDocuments: async (formData) => {
    const res = await api.post('/verification/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  getStatus: async () => {
    const res = await api.get('/verification/status/');
    return res.data;
  },

  getAllPending: async () => {
    const res = await api.get('/verification/pending/');
    return res.data;
  },

  review: async (id, action, notes) => {
    const res = await api.post(`/verification/${id}/review/`, { action, notes });
    return res.data;
  }
};

export const adminService = {
  getAllUsers: async () => {
    const res = await api.get('/admin/users/');
    return res.data;
  },

  getStats: async () => {
    const res = await api.get('/admin/stats/');
    return res.data;
  },

  getAllBookings: async () => {
    const res = await api.get('/admin/bookings/');
    return res.data;
  }
};