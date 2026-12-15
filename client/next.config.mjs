/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: '/nurselists', destination: '/nurses' },
      { source: '/nurselist', destination: '/nurses' },
      { source: '/doctorlist', destination: '/doctors' },
      { source: '/doctorlists', destination: '/doctors' },
      { source: '/doctor-nurse/doctorlist', destination: '/doctors' },
      { source: '/doctor-nurse/nurselists', destination: '/nurses' },
      { source: '/doctor-nurse/doctors/:id', destination: '/doctorDetail/:id' },
      { source: '/doctor-nurse/nurse/:id', destination: '/nurseDetail/:id' },
      { source: '/doctor-nurse', destination: '/doctors' },
      { source: '/pharmacy-lab', destination: '/pharmacy' },
      { source: '/pharmacy&lab', destination: '/pharmacy' },
      { source: '/pharmacy%20&%20lab', destination: '/pharmacy' },
      { source: '/pharmacy & lab', destination: '/pharmacy' },
      { source: '/medicine-lab', destination: '/pharmacy' },
      { source: '/medicine & lab', destination: '/pharmacy' },
      { source: '/medicine-store', destination: '/medicine' },
      { source: '/medicines', destination: '/medicine' },
      { source: '/medicine-store/search', destination: '/medicine' },
      { source: '/labtest', destination: '/lab' },
      { source: '/labtest/shop', destination: '/lab' },
      { source: '/cart', destination: '/medicineCart' },
      { source: '/order', destination: '/profile' },
      { source: '/orders', destination: '/profile' },
      { source: '/track-order', destination: '/profile' },
      { source: '/appointment', destination: '/doctors' },
    ];
  },
};

export default nextConfig;
