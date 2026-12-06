module.exports = {
  images: {
    domains: [
      "ds0fmzhunbzyk.cloudfront.net",
      "cdn.irtizahafiz.com",
      "i.ytimg.com", //youtube thumbnails
    ],
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/blog/my-10-credit-cards-setup-for-2027",
        destination: "/blog/my-2027-travel-credit-card-strategy",
        permanent: true,
      },
    ];
  },
};
