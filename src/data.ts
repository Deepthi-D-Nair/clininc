import {
  Stethoscope,
  Baby,
  ShieldCheck,
  Thermometer,
  HeartPulse,
  Users,
  type LucideIcon,
} from 'lucide-react';

export const CLINIC = {
  name: 'Paithal Clinic',
  doctor: 'Dr. Neethu Mohan',
  credentials: 'MBBS, DNB (Paediatrics)',
  regNo: '49862',
  phoneDisplay: '+91 85472 25042',
  phoneTel: '+918547225042',
  whatsapp: '918547225042',
  addressLines: ['East of Town LP School, Chakkarakulam', 'Cherthala, Kerala – 688524'],
  mapQuery: 'Paithal Clinic, Chakkarakulam, Cherthala, Kerala 688524',
  hours: 'Mon – Sat: 5:00 PM – 7:00 PM',
  hoursShort: '5 – 7 PM',
  closed: 'Sunday: Closed',
  logo:
    'https://static.wixstatic.com/media/3006e6_50928eadd5024fe684c7c1bc252ff133~mv2.png/v1/crop/x_34,y_10,w_466,h_456/fill/w_95,h_92,fp_0.50_0.50,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/2026-01-02-removebg-preview.png',
  heroImage:
    'https://static.wixstatic.com/media/3006e6_863765ceda53413487c88c0cdb4e27bc~mv2.jpeg/v1/fill/w_1920,h_1080,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/3006e6_863765ceda53413487c88c0cdb4e27bc~mv2.jpeg',
  doctorImage:
    'https://static.wixstatic.com/media/3006e6_f477ffa97f9d4a40a26999888850957e~mv2.jpg/v1/crop/x_415,y_152,w_1395,h_1295/fill/w_1395,h_1295,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/WhatsApp%20Image%202026-03-03%20at%206_35_edited.jpg',
};

export type Service = {
  title: string;
  short: string;
  description: string;
  icon: LucideIcon;
  bg: string;
  fg: string;
};

export const SERVICES: Service[] = [
  {
    title: 'Consultation',
    short: 'Careful, unhurried evaluation',
    description:
      "Personalized paediatric care focused on individual attention and careful clinical evaluation tailored to your child's unique needs. We provide evidence-based medical advice and clear explanations to empower families with confidence.",
    icon: Stethoscope,
    bg: 'bg-sky',
    fg: 'text-sky-deep',
  },
  {
    title: 'Growth & Development Monitoring',
    short: 'Every milestone, tracked',
    description:
      'Regular assessment of physical, emotional, and developmental milestones. Early identification and guidance to ensure healthy growth at every stage.',
    icon: Baby,
    bg: 'bg-peach',
    fg: 'text-peach-deep',
  },
  {
    title: 'Immune Health Guidance',
    short: 'Stronger every season',
    description:
      'Personalized medical consultation focused on supporting your child’s immune health. Evidence-based guidance is offered to help strengthen immunity and prevent common illnesses.',
    icon: ShieldCheck,
    bg: 'bg-mint',
    fg: 'text-mint-deep',
  },
  {
    title: 'Fever & Infection Management',
    short: 'Quick relief, accurate care',
    description:
      'Accurate diagnosis and effective treatment for fevers and common infections. Prompt care to ensure quick recovery and comfort for your child.',
    icon: Thermometer,
    bg: 'bg-butter',
    fg: 'text-butter-deep',
  },
  {
    title: 'Newborn Care & Infant Checkups',
    short: 'Gentle first months',
    description:
      'Specialized care for newborns and infants during their crucial early months. Monitoring feeding, growth, immunity, and developmental progress.',
    icon: HeartPulse,
    bg: 'bg-lilac',
    fg: 'text-lilac-deep',
  },
  {
    title: 'Parental Guidance & Counseling',
    short: 'Confidence for parents',
    description:
      'Dedicated time for parents to discuss concerns, receive expert medical advice, and gain confidence in managing their child’s health and well-being.',
    icon: Users,
    bg: 'bg-sky',
    fg: 'text-primary',
  },
];

export const EXPERIENCE = {
  current: {
    role: 'Consultant Paediatrician',
    hospital: 'We One Hospital, Kavunkal',
    hours: 'Morning consultations 9:30 AM – 1:00 PM',
  },
  previous: ['KVM Hospital', 'Poochakal Medical Center', 'Rishiram Hospital'],
};

export const EDUCATION = [
  {
    degree: 'MBBS',
    institution: 'Government Medical College Thiruvananthapuram',
    batch: '2007 Batch',
  },
  {
    degree: 'DNB Paediatrics',
    institution: 'G. Kuppuswamy Naidu Memorial Hospital (GKNM), Coimbatore',
    batch: '2018 Batch',
  },
];

export const NAV = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Doctor', id: 'doctor' },
  { label: 'Services', id: 'services' },
  { label: 'Contact', id: 'contact' },
];

export const WHATSAPP_TEXT = `Hello ${CLINIC.name}, I would like to book an appointment with ${CLINIC.doctor} for my child.\n\nParent's name:\nChild's name & age:\nPreferred day:\nReason for visit:`;
export const whatsappUrl = (text = WHATSAPP_TEXT) => `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(text)}`;
export const openWhatsApp = () => window.open(whatsappUrl(), '_blank', 'noopener,noreferrer');
