/**
 * Mock Payment Service - Simulates MPESA payments for development/testing
 * In production, this would be replaced with real MPESA integration
 */

const MOCK_PAYMENTS = new Map();

export const mockPaymentService = {
  /**
   * Simulate initiating a payment
   * - 80% success rate
   * - 20% simulated timeout
   */
  initiatePayment: async (bookingId, phone) => {
    return new Promise((resolve, reject) => {
      // Simulate network delay
      const delay = Math.random() * 2000 + 1000; // 1-3 seconds
      
      setTimeout(() => {
        // 80% success rate
        const isSuccess = Math.random() < 0.8;
        
        if (isSuccess) {
          const transactionId = `TRX${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
          
          MOCK_PAYMENTS.set(bookingId, {
            transactionId,
            phone,
            amount: 0, // Set by booking
            status: 'pending',
            initiatedAt: new Date(),
          });

          resolve({
            success: true,
            message: 'STK push sent successfully',
            transactionId,
            phone: `${phone.substring(0, 3)}****${phone.substring(7)}`, // Mask for security
            status: 'pending',
          });
        } else {
          // Simulate occasional failures
          const errors = [
            'Connection timeout. Please try again.',
            'Invalid phone number format',
            'MPESA service temporarily unavailable',
            'Too many requests. Please try again in 30 seconds.',
          ];
          
          reject({
            response: {
              data: {
                message: errors[Math.floor(Math.random() * errors.length)],
              },
            },
          });
        }
      }, delay);
    });
  },

  /**
   * Check payment status (simulated)
   */
  checkPaymentStatus: async (bookingId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const payment = MOCK_PAYMENTS.get(bookingId);
        
        if (!payment) {
          resolve({ status: 'not_found' });
          return;
        }

        // Simulate 70% chance payment completes after 15 seconds
        const elapsed = Date.now() - payment.initiatedAt.getTime();
        if (elapsed > 15000) {
          const isCompleted = Math.random() < 0.7;
          payment.status = isCompleted ? 'completed' : 'failed';
        }

        resolve({
          transactionId: payment.transactionId,
          status: payment.status,
          phone: payment.phone,
        });
      }, 500);
    });
  },

  /**
   * Confirm payment (for simulating PIN entry)
   */
  confirmPayment: async (bookingId, pin) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const payment = MOCK_PAYMENTS.get(bookingId);
        
        if (!payment) {
          reject({
            response: {
              data: { message: 'Payment session not found' },
            },
          });
          return;
        }

        // Mock PIN validation: any 4-digit PIN works, empty fails
        if (!pin || pin.length !== 4 || !/^\d+$/.test(pin)) {
          reject({
            response: {
              data: { message: 'Invalid PIN. Please enter a 4-digit PIN.' },
            },
          });
          return;
        }

        // 90% success rate after PIN entry
        const isSuccess = Math.random() < 0.9;
        
        if (isSuccess) {
          payment.status = 'completed';
          payment.pin = pin;
          payment.completedAt = new Date();

          resolve({
            success: true,
            message: 'Payment completed successfully',
            transactionId: payment.transactionId,
            status: 'completed',
            amount: payment.amount,
          });
        } else {
          reject({
            response: {
              data: { message: 'Payment failed. Insufficient funds or incorrect PIN.' },
            },
          });
        }
      }, 2000); // Simulate processing time
    });
  },

  /**
   * Get mock payment history
   */
  getPaymentHistory: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const history = Array.from(MOCK_PAYMENTS.values()).map(p => ({
          transactionId: p.transactionId,
          phone: p.phone,
          status: p.status,
          initiatedAt: p.initiatedAt,
          completedAt: p.completedAt || null,
        }));

        resolve(history);
      }, 500);
    });
  },

  /**
   * Clear mock payment data (for testing)
   */
  clearMockData: () => {
    MOCK_PAYMENTS.clear();
  },
};

export default mockPaymentService;
