// Single source for company facts. null = not supplied yet: the site then shows "to be added", never a made-up value.
// Fill these in when you have them; no other file needs editing.
export const company = {
  cin: null,
  gstin: null,
  udyam: null,
  address: null,        // registered office, e.g. "Street, District, Chennai" (street and district only)
  phoneDisplay: null,   // e.g. "+91 98xxx xxxxx"
  phoneTel: null,       // digits for tel: link, e.g. "+9198xxxxxxxx"
  whatsapp: null,       // digits with country code for wa.me, e.g. "9198xxxxxxxx"
  email: null,
  replyTime: null,      // publish only a promise the team can keep, e.g. "within 2 working hours"
};
