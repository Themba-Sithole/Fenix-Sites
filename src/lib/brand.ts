/** Single source of truth for public-facing brand contact details. */
export const brand = {
  name: 'Fenix Sites',
  email: 'info@fenixsites.co.za',
  phoneDisplay: '+27 62 334 7216',
  phoneTel: '+27623347216',
  location: 'Hout Bay, Cape Town',
  country: 'South Africa',
  origin: 'https://www.fenixsites.co.za',
  social: {
    instagram: 'https://www.instagram.com/fenixsite/',
    facebook: 'https://www.facebook.com/profile.php?id=61584104951139',
    linkedin: 'https://www.linkedin.com/company/fenix-sites/',
  },
} as const

export const mailto = `mailto:${brand.email}`
export const telHref = `tel:${brand.phoneTel}`
