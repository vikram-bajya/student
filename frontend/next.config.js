/** @type {import('next').Type} */
const nextConfig = {
  images: {
    domains: [
      "localhost",
      "upsc.gov.in",
      "ssc.nic.in",
      "nta.ac.in",
      "lh3.googleusercontent.com", // Google OAuth images
    ],
  },
};

module.exports = nextConfig;
