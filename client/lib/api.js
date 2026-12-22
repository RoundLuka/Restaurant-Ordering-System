const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const API_URL = /^https?:\/\//i.test(apiUrl) ? apiUrl : `https://${apiUrl}`;

export default API_URL.replace(/\/+$/, "");
