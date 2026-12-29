import axios from 'axios';

const BASE_URL = 'https://vendor-details-backend-hfnc899zb-vmoniimano-6748s-projects.vercel.app/vendors';

export const API_ENDPOINTS = {
  list: 'GET /vendors/',
  create: 'POST /vendors/',
  getOne: (id) => `GET /vendors/${id}`,
  update: (id) => `PUT /vendors/${id}`,
  remove: (id) => `DELETE /vendors/${id}`,
};

export function formatApiError(error) {
  const detail = error.response?.data?.detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ');
  }
  if (typeof detail === 'string') {
    return detail;
  }
  return error.message || 'Something went wrong';
}

/** @param {{ name: string, email: string, companyName: string }} fields */
export function toVendorBody({ name, email, companyName }) {
  return {
    name,
    email,
    company_name: companyName,
  };
}

export async function fetchVendors() {
  const { data } = await axios.get(`${BASE_URL}/`);
  return data;
}

export async function fetchVendorById(vendorId) {
  const { data } = await axios.get(`${BASE_URL}/${vendorId}`);
  return data;
}

export async function createVendor(fields) {
  const { data } = await axios.post(`${BASE_URL}/`, toVendorBody(fields));
  return data;
}

export async function updateVendor(vendorId, fields) {
  const { data } = await axios.put(`${BASE_URL}/${vendorId}`, toVendorBody(fields));
  return data;
}

export async function deleteVendor(vendorId) {
  const { data } = await axios.delete(`${BASE_URL}/${vendorId}`);
  return data;
}