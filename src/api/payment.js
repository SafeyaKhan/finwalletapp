import { API } from '../services/api';

export const addCard = async (paymentMethodId, isDefault = false) => {
  const res = await API.post('/payment/add-card', {
    paymentMethodId,
    isDefault,
  });
  return res.data;
};

export const getPaymentMethods = async () => {
  const res = await API.get('/payment/methods');
  return res.data;
};

export const deletePaymentMethod = async paymentMethodId => {
  const res = await API.delete(`/payment/methods/${paymentMethodId}`);
  return res.data;
};

export const setDefaultPaymentMethod = async paymentMethodId => {
  const res = await API.post('/payment/methods/default', {
    paymentMethodId,
  });
  return res.data;
};

export const processPayment = async (
  paymentMethodId,
  amount,
  recipientId,
  description,
) => {
  const res = await API.post('/payment/process', {
    paymentMethodId,
    amount,
    recipientId,
    description,
  });
  return res.data;
};

export const getTransactionHistory = async (limit = 10, skip = 0) => {
  const res = await API.get('/payment/history', {
    params: { limit, skip },
  });
  return res.data;
};
