import axios from 'axios';

// Create Axios Instance
const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Initial mock database in case backend is not running or missing endpoints
const DEFAULT_DEPARTMENTS = [
  { departmentId: 1, departmentName: 'General Medicine' },
  { departmentId: 2, departmentName: 'Cardiology' },
  { departmentId: 3, departmentName: 'Orthopedics' },
  { departmentId: 4, departmentName: 'Pediatrics' },
  { departmentId: 5, departmentName: 'Neurology' },
  { departmentId: 6, departmentName: 'Dermatology' },
  { departmentId: 7, departmentName: 'ENT' },
  { departmentId: 8, departmentName: 'Ophthalmology' },
  { departmentId: 9, departmentName: 'Gynecology' },
  { departmentId: 10, departmentName: 'Urology' }
];

const DOCTOR_TEMPLATES = [
  // General Medicine (departmentId: 1)
  {
    doctorName: 'Dr. K. Anbarasan',
    specialization: 'General Physician',
    qualification: 'MBBS, MD General Medicine',
    experience: '15 Years',
    consultationFee: '₹400',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '4,200+',
    bio: 'Senior General Physician with expertise in chronic disease management and family medicine.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Selvaraj Pandian',
    specialization: 'General Physician',
    qualification: 'MBBS, MD Internal Medicine',
    experience: '10 Years',
    consultationFee: '₹350',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.6,
    patientsServed: '2,100+',
    bio: 'Expert in infectious diseases, lifestyle medicine, and preventive health screenings.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Sneha Kulkarni',
    specialization: 'General Physician',
    qualification: 'MBBS, MD General Medicine',
    experience: '8 Years',
    consultationFee: '₹300',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '1,800+',
    bio: 'Compassionate physician focusing on geriatric care, diabetes, and hypertension management.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Sridevi Palanisamy',
    specialization: 'General Physician',
    qualification: 'MBBS, DNB General Medicine',
    experience: '12 Years',
    consultationFee: '₹400',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '3,000+',
    bio: 'Specialist in metabolic disorders, thyroid management, and adult vaccinations.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  // Cardiology (departmentId: 2)
  {
    doctorName: 'Dr. S. Ramakrishnan',
    specialization: 'Cardiologist',
    qualification: 'MBBS, MD, DM Cardiology',
    experience: '20 Years',
    consultationFee: '₹800',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.9,
    patientsServed: '6,500+',
    bio: 'Renowned interventional cardiologist with extensive experience in angioplasty and pacemaker implantation.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Priya Dharshini',
    specialization: 'Cardiologist',
    qualification: 'MBBS, MD, DM Cardiology',
    experience: '11 Years',
    consultationFee: '₹650',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '2,800+',
    bio: 'Specialist in non-invasive cardiology, pediatric echo, and cardiac rehabilitation.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Vikram Reddy',
    specialization: 'Cardiologist',
    qualification: 'MBBS, MD, DNB Cardiology',
    experience: '14 Years',
    consultationFee: '₹700',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '3,500+',
    bio: 'Dedicated cardiologist skilled in managing heart failure, coronary artery disease, and preventative cardiac care.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  // Orthopedics (departmentId: 3)
  {
    doctorName: 'Dr. Rajesh Kumar',
    specialization: 'Orthopedician',
    qualification: 'MBBS, MS Orthopedics',
    experience: '12 Years',
    consultationFee: '₹600',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '2,500+',
    bio: 'Expert in joint replacement surgery, arthroscopy, and complex trauma management.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. M. Balamurugan',
    specialization: 'Orthopedician',
    qualification: 'MBBS, MS, MCh Orthopedics',
    experience: '16 Years',
    consultationFee: '₹650',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.9,
    patientsServed: '3,900+',
    bio: 'Specializes in spine surgery, pediatric orthopedics, and sports injury rehabilitation.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Saranya Devi',
    specialization: 'Orthopedician',
    qualification: 'MBBS, D.Ortho, DNB Orthopedics',
    experience: '9 Years',
    consultationFee: '₹500',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.6,
    patientsServed: '1,900+',
    bio: 'Focused on osteoporosis management, fracture treatment, and women\'s bone health.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  // Pediatrics (departmentId: 4)
  {
    doctorName: 'Dr. Kavitha Rajendran',
    specialization: 'Pediatrician',
    qualification: 'MBBS, MD Pediatrics, DCH',
    experience: '14 Years',
    consultationFee: '₹500',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.9,
    patientsServed: '4,800+',
    bio: 'Senior pediatrician specializing in neonatal care, growth monitoring, and childhood allergies.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Rahul Nair',
    specialization: 'Pediatrician',
    qualification: 'MBBS, DNB Pediatrics',
    experience: '10 Years',
    consultationFee: '₹450',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '3,100+',
    bio: 'Passionate child specialist expert in immunizations, developmental pediatrics, and pediatric nutrition.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. J. Vignesh',
    specialization: 'Pediatrician',
    qualification: 'MBBS, MD Pediatrics',
    experience: '7 Years',
    consultationFee: '₹400',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.6,
    patientsServed: '1,500+',
    bio: 'Focused on general pediatric care, childhood asthma, and infectious disease management in kids.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  // Neurology (departmentId: 5)
  {
    doctorName: 'Dr. Arul Selvan',
    specialization: 'Neurologist',
    qualification: 'MBBS, MD, DM Neurology',
    experience: '18 Years',
    consultationFee: '₹750',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.9,
    patientsServed: '5,000+',
    bio: 'Senior neurologist specializing in stroke intervention, epilepsy management, and neuromuscular disorders.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Anandhi Raman',
    specialization: 'Neurologist',
    qualification: 'MBBS, MD, DM Neurology',
    experience: '13 Years',
    consultationFee: '₹700',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '3,205+',
    bio: 'Specialist in neurodegenerative diseases, headache management, and neuro-rehabilitation.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Amit Sharma',
    specialization: 'Neurologist',
    qualification: 'MBBS, DNB, DM Neurology',
    experience: '10 Years',
    consultationFee: '₹650',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '2,200+',
    bio: 'Expert in movement disorders, Parkinson\'s disease, and clinical neurophysiology.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  // Dermatology (departmentId: 6)
  {
    doctorName: 'Dr. Meera Krishnan',
    specialization: 'Dermatologist',
    qualification: 'MBBS, MD Dermatology, DVD',
    experience: '15 Years',
    consultationFee: '₹600',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '5,200+',
    bio: 'Experienced dermatologist specializing in clinical dermatology, acne scars, and laser treatments.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. G. Balasubramanian',
    specialization: 'Dermatologist',
    qualification: 'MBBS, DDVL, MD Dermatology',
    experience: '12 Years',
    consultationFee: '₹550',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '3,300+',
    bio: 'Expert in treating eczema, psoriasis, hair loss, and cosmetic dermatological procedures.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Sujata Roy',
    specialization: 'Dermatologist',
    qualification: 'MBBS, MD Dermatology',
    experience: '8 Years',
    consultationFee: '₹500',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.6,
    patientsServed: '1,700+',
    bio: 'Focused on pediatric dermatology, pigmentary disorders, and skin allergy diagnostic testing.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  // ENT (departmentId: 7)
  {
    doctorName: 'Dr. Thangavelu Raja',
    specialization: 'ENT Surgeon',
    qualification: 'MBBS, MS ENT, DLO',
    experience: '17 Years',
    consultationFee: '₹500',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '4,600+',
    bio: 'Senior ENT surgeon specializing in sinus surgery, tonsillectomies, and micro-ear surgeries.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Deepa Sundaram',
    specialization: 'ENT Surgeon',
    qualification: 'MBBS, DLO, DNB ENT',
    experience: '11 Years',
    consultationFee: '₹450',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '2,500+',
    bio: 'Specialist in hearing evaluation, snoring disorders, and pediatric ENT consultations.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Debasis Mohanty',
    specialization: 'ENT Specialist',
    qualification: 'MBBS, MS ENT',
    experience: '9 Years',
    consultationFee: '₹400',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.5,
    patientsServed: '1,900+',
    bio: 'Dedicated otolaryngologist focused on allergy treatment, vertigo management, and voice disorders.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  // Ophthalmology (departmentId: 8)
  {
    doctorName: 'Dr. G. Chitra',
    specialization: 'Ophthalmologist',
    qualification: 'MBBS, MS Ophthalmology',
    experience: '16 Years',
    consultationFee: '₹450',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.9,
    patientsServed: '5,100+',
    bio: 'Ophthalmic surgeon specialized in cataract surgery (Phaco), LASIK, and glaucoma management.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. K. Karthik',
    specialization: 'Ophthalmologist',
    qualification: 'MBBS, DO, DNB Ophthalmology',
    experience: '10 Years',
    consultationFee: '₹400',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '2,800+',
    bio: 'Specialist in diabetic retinopathy screening, corneal diseases, and pediatric eye care.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Jerome Fernandez',
    specialization: 'Ophthalmologist',
    qualification: 'MBBS, MS Ophthalmology',
    experience: '13 Years',
    consultationFee: '₹450',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '3,200+',
    bio: 'Expert in refractive surgeries, dry eye management, and emergency ocular trauma.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  // Gynecology (departmentId: 9)
  {
    doctorName: 'Dr. Yasmin Banu',
    specialization: 'Gynecologist',
    qualification: 'MBBS, MS OBGYN, DGO',
    experience: '14 Years',
    consultationFee: '₹600',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.9,
    patientsServed: '4,300+',
    bio: 'Experienced obstetrician and gynecologist specializing in high-risk pregnancy care and laparoscopic surgery.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Ananya Hegde',
    specialization: 'Gynecologist',
    qualification: 'MBBS, MD OBGYN',
    experience: '11 Years',
    consultationFee: '₹550',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '2,600+',
    bio: 'Specialist in infertility treatments, adolescent gynecology, and menopausal health counseling.',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. Kumaravel Swaminathan',
    specialization: 'Gynecologist',
    qualification: 'MBBS, MS OBGYN',
    experience: '18 Years',
    consultationFee: '₹600',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '4,900+',
    bio: 'Senior gynecologist expert in gynecological oncology, pelvic floor reconstructive surgery, and prenatal diagnostics.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  // Urology (departmentId: 10)
  {
    doctorName: 'Dr. Muthu Karuppan',
    specialization: 'Urologist',
    qualification: 'MBBS, MS, MCh Urology',
    experience: '19 Years',
    consultationFee: '₹750',
    availableDays: 'Mon–Fri',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.9,
    patientsServed: '5,400+',
    bio: 'Renowned urologist with expertise in kidney transplant, laser prostate surgery, and urinary stone removal.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. N. Vijayakumar',
    specialization: 'Urologist',
    qualification: 'MBBS, MS, DNB Urology',
    experience: '12 Years',
    consultationFee: '₹650',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.7,
    patientsServed: '2,900+',
    bio: 'Specialist in male infertility, pediatric urology, and keyhole surgeries for kidney stones.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    doctorName: 'Dr. P. Subramani',
    specialization: 'Urologist',
    qualification: 'MBBS, MS, MCh Urology',
    experience: '15 Years',
    consultationFee: '₹700',
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: 4.8,
    patientsServed: '3,400+',
    bio: 'Experienced urological surgeon focusing on uro-oncology, female urology, and reconstructive urology.',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  }
];

const DEFAULT_DOCTORS = DOCTOR_TEMPLATES.map((t, idx) => {
  let deptId = 1;
  if (idx < 4) deptId = 1;
  else if (idx < 7) deptId = 2;
  else if (idx < 10) deptId = 3;
  else if (idx < 13) deptId = 4;
  else if (idx < 16) deptId = 5;
  else if (idx < 19) deptId = 6;
  else if (idx < 22) deptId = 7;
  else if (idx < 25) deptId = 8;
  else if (idx < 28) deptId = 9;
  else deptId = 10;
  
  return {
    doctorId: idx + 1,
    doctorName: t.doctorName,
    specialization: t.specialization,
    department: DEFAULT_DEPARTMENTS.find(d => d.departmentId === deptId)
  };
});

const TAMIL_FIRST_NAMES_MALE = [
  'Karthik', 'Vignesh', 'Saravanan', 'Arun', 'Senthil', 'Murugan', 'Kumar', 'Balaji',
  'Vijay', 'Sathish', 'Dinesh', 'Ramesh', 'Suresh', 'Selvam', 'Ganesan', 'Rajesh',
  'Manoj', 'Vinoth', 'Pradeep', 'Naveen', 'Deepak', 'Hari', 'Hariharan', 'Ranjith',
  'Gopal', 'Vasudevan', 'Mani', 'Pandian', 'Karuppiah', 'Alagappan', 'Swaminathan',
  'Palanisamy', 'Duraisamy', 'Kuppusamy', 'Perumal', 'Ramasamy', 'Krishnan', 'Raghavan',
  'Narayanan', 'Parthasarathy', 'Ranganathan', 'Sundar', 'Anbarasan', 'Arulselvan'
];

const TAMIL_FIRST_NAMES_FEMALE = [
  'Priya', 'Ananya', 'Devi', 'Lakshmi', 'Shalini', 'Kavitha', 'Ramya', 'Thangam',
  'Divya', 'Chitra', 'Archana', 'Abirami', 'Meenakshi', 'Saranya', 'Deepa', 'Sridevi',
  'Gayathri', 'Nandhini', 'Sindhu', 'Keerthana', 'Abhinaya', 'Uma', 'Revathi', 'Radha',
  'Kokila', 'Preethi', 'Yamuna', 'Bhavani', 'Janani', 'Kala', 'Selvi', 'Sujatha',
  'Meera', 'Pavithra', 'Sowmya', 'Aishwarya', 'Kirthika', 'Soundarya', 'Janaki', 'Anandhi'
];

const TAMIL_LAST_NAMES = [
  'Krishnan', 'Rajan', 'Karthikeyan', 'Srinivasan', 'Subramanian', 'Balasubramanian',
  'Pillai', 'Mudaliar', 'Gounder', 'Thevar', 'Nadar', 'Chettiar', 'Iyer', 'Kumar',
  'Sundaram', 'Mani', 'Pandian', 'Raman', 'Swaminathan', 'Fernandez', 'Banu'
];

const CITIES = [
  'Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli',
  'Erode', 'Tiruppur', 'Vellore', 'Thanjavur', 'Nagercoil'
];

const generateMockPatients = () => {
  const list = [];
  list.push({
    patientId: 1,
    patientName: 'Priya Srinivasan',
    age: 30,
    gender: 'Female',
    phoneNumber: '9876543210',
    city: 'Chennai'
  });

  for (let i = 2; i <= 110; i++) {
    const isMale = (i % 2 === 0);
    const isTamil = (i % 10 < 8);
    let firstName = '';
    let lastName = '';
    const gender = isMale ? 'Male' : 'Female';
    
    if (isTamil) {
      if (isMale) {
        firstName = TAMIL_FIRST_NAMES_MALE[i % TAMIL_FIRST_NAMES_MALE.length];
      } else {
        firstName = TAMIL_FIRST_NAMES_FEMALE[i % TAMIL_FIRST_NAMES_FEMALE.length];
      }
      lastName = TAMIL_LAST_NAMES[(i * 3) % TAMIL_LAST_NAMES.length];
    } else {
      if (isMale) {
        const maleOthers = ['Amit', 'Rahul', 'Sanjay', 'Rohan', 'Aditya', 'Anil', 'Vikram', 'Rajesh'];
        firstName = maleOthers[i % maleOthers.length];
      } else {
        const femaleOthers = ['Sneha', 'Ananya', 'Sujata', 'Neha', 'Pooja', 'Sunita', 'Deepika', 'Sonia'];
        firstName = femaleOthers[i % femaleOthers.length];
      }
      lastName = ['Sharma', 'Dutt', 'Reddy', 'Hegde', 'Nair', 'Mohanty', 'Roy', 'Kulkarni', 'Joshi', 'Patel'][i % 10];
    }
    
    const age = 10 + ((i * 7) % 75);
    const phone = `9${((i * 1234567) % 900000000 + 100000000)}`;
    const city = CITIES[(i * 7) % CITIES.length];
    
    list.push({
      patientId: i,
      patientName: `${firstName} ${lastName}`,
      age,
      gender,
      phoneNumber: phone,
      city
    });
  }
  return list;
};

const DEFAULT_PATIENTS = generateMockPatients();

const generateMockAppointmentsAndQueues = (patients, doctors) => {
  const appointments = [];
  const queues = [];
  
  const todayStr = new Date().toISOString().split('T')[0];
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  const dayBefore = new Date();
  dayBefore.setDate(dayBefore.getDate() - 2);
  const dayBeforeStr = dayBefore.toISOString().split('T')[0];

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'
  ];

  let apptIdCounter = 1;
  let queueIdCounter = 1;

  for (let i = 0; i < 40; i++) {
    const patient = patients[i % patients.length];
    const doctor = doctors[(i * 3) % doctors.length];
    const time = timeSlots[i % timeSlots.length];
    const status = (i % 8 === 0) ? 'Cancelled' : 'Completed';
    
    const app = {
      appointmentId: apptIdCounter++,
      appointmentDate: yesterdayStr,
      appointmentTime: time,
      status,
      patient,
      doctor
    };
    appointments.push(app);
    
    queues.push({
      queueId: queueIdCounter++,
      queueNumber: `Q-${100 + i}`,
      status: status === 'Cancelled' ? 'SKIPPED' : 'COMPLETED',
      appointment: app
    });
  }

  for (let i = 40; i < 75; i++) {
    const patient = patients[i % patients.length];
    const doctor = doctors[(i * 2) % doctors.length];
    const time = timeSlots[i % timeSlots.length];
    
    const app = {
      appointmentId: apptIdCounter++,
      appointmentDate: dayBeforeStr,
      appointmentTime: time,
      status: 'Completed',
      patient,
      doctor
    };
    appointments.push(app);
    queues.push({
      queueId: queueIdCounter++,
      queueNumber: `Q-${100 + i}`,
      status: 'COMPLETED',
      appointment: app
    });
  }

  for (let i = 75; i < 115; i++) {
    const patient = patients[i % patients.length];
    const doctor = doctors[(i * 7) % doctors.length];
    const slotIdx = i % timeSlots.length;
    const time = timeSlots[slotIdx];
    
    let status = 'Scheduled';
    let queueStatus = 'WAITING';
    
    if (slotIdx < 5) {
      status = 'Completed';
      queueStatus = 'COMPLETED';
    } else if (slotIdx === 5) {
      status = 'In Progress';
      queueStatus = (i % 3 === 0) ? 'PAUSED' : 'ACTIVE';
    } else {
      status = 'Scheduled';
      queueStatus = 'WAITING';
    }

    const app = {
      appointmentId: apptIdCounter++,
      appointmentDate: todayStr,
      appointmentTime: time,
      status,
      patient,
      doctor
    };
    appointments.push(app);
    
    queues.push({
      queueId: queueIdCounter++,
      queueNumber: `Q-${100 + i}`,
      status: queueStatus,
      appointment: app
    });
  }

  for (let i = 115; i < 135; i++) {
    const patient = patients[i % patients.length];
    const doctor = doctors[(i * 4) % doctors.length];
    const time = timeSlots[i % timeSlots.length];
    
    appointments.push({
      appointmentId: apptIdCounter++,
      appointmentDate: tomorrowStr,
      appointmentTime: time,
      status: 'Scheduled',
      patient,
      doctor
    });
  }

  return { appointments, queues };
};

const generatedData = generateMockAppointmentsAndQueues(DEFAULT_PATIENTS, DEFAULT_DOCTORS);
const DEFAULT_APPOINTMENTS = generatedData.appointments;
const DEFAULT_QUEUES = generatedData.queues;

// Helper to enrich doctor objects with UI metadata
const enrichDoctorData = (doctor) => {
  if (!doctor) return doctor;
  const template = DOCTOR_TEMPLATES.find(
    t => t.doctorName?.toLowerCase() === doctor.doctorName?.toLowerCase()
  );
  if (template) {
    return { ...doctor, ...template, doctorId: doctor.doctorId };
  }
  const nameHash = doctor.doctorName ? doctor.doctorName.length : 10;
  const experience = 5 + (nameHash % 20);
  const consultationFee = `₹${300 + (nameHash % 6) * 100}`;
  const rating = (4.5 + (nameHash % 5) * 0.1).toFixed(1);
  const patientsServed = `${(experience * 250) + (nameHash % 10) * 50}+`;
  return {
    ...doctor,
    qualification: 'MBBS, MD',
    experience: `${experience} Years`,
    consultationFee,
    availableDays: 'Mon–Sat',
    availableTimeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'],
    rating: parseFloat(rating),
    patientsServed,
    bio: `Experienced specialist serving patients with dedication and care.`,
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  };
};

// A helper to enrich patient objects with UI metadata (like city)
const enrichPatientData = (patient) => {
  if (!patient) return patient;
  if (patient.city) return patient;
  const idHash = patient.patientId ? patient.patientId : 0;
  const city = CITIES[idHash % CITIES.length];
  return {
    ...patient,
    city
  };
};

// Helper to initialize local storage mock data
const initLocalStorage = () => {
  const users = localStorage.getItem('mq_users');
  if (users && users.includes('Alice Smith')) {
    localStorage.removeItem('mq_departments');
    localStorage.removeItem('mq_doctors');
    localStorage.removeItem('mq_patients');
    localStorage.removeItem('mq_appointments');
    localStorage.removeItem('mq_queue');
    localStorage.removeItem('mq_users');
  }

  if (!localStorage.getItem('mq_departments')) {
    localStorage.setItem('mq_departments', JSON.stringify(DEFAULT_DEPARTMENTS));
  }
  if (!localStorage.getItem('mq_doctors')) {
    localStorage.setItem('mq_doctors', JSON.stringify(DEFAULT_DOCTORS));
  }
  if (!localStorage.getItem('mq_patients')) {
    localStorage.setItem('mq_patients', JSON.stringify(DEFAULT_PATIENTS));
  }
  if (!localStorage.getItem('mq_appointments')) {
    localStorage.setItem('mq_appointments', JSON.stringify(DEFAULT_APPOINTMENTS));
  }
  if (!localStorage.getItem('mq_queue')) {
    localStorage.setItem('mq_queue', JSON.stringify(DEFAULT_QUEUES));
  }
  if (!localStorage.getItem('mq_users')) {
    // Standard mock credentials
    localStorage.setItem('mq_users', JSON.stringify([
      { username: 'patient@mediqueue.com', password: 'password', role: 'Patient', name: 'Priya Srinivasan', id: 1 },
      { username: 'doctor@mediqueue.com', password: 'password', role: 'Doctor', name: 'Dr. K. Anbarasan', id: 1 },
      { username: 'admin@mediqueue.com', password: 'admin123', role: 'Admin', name: 'Aditya Iyer', id: 999 }
    ]));
  }
};

initLocalStorage();

// Helper functions to get/set local mock data
const getMockData = (key) => JSON.parse(localStorage.getItem(key));
const setMockData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// Dynamic API Service wrapper
export const apiService = {
  // Authentication APIs
  login: async (username, password) => {
    if (username.toLowerCase() === 'admin@mediqueue.com') {
      throw new Error('Admin logins are restricted. Please use the secure hospital staff gateway.');
    }
    try {
      // Backend request
      const response = await API.post('/login', { username, password });
      // Store standard session token
      const token = `mock-token-${Date.now()}`;
      sessionStorage.setItem('mq_auth_token', token);
      return response.data;
    } catch (error) {
      console.warn('Authentication backend error, using client-side mock...', error.message);
      // Fallback local lookup
      const users = getMockData('mq_users');
      const foundUser = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
      if (foundUser) {
        if (foundUser.role === 'Admin') {
          throw new Error('Admin logins are restricted. Please use the secure hospital staff gateway.');
        }
        const token = `mock-token-${Date.now()}`;
        sessionStorage.setItem('mq_auth_token', token);
        return {
          success: true,
          username: foundUser.username,
          role: foundUser.role,
          name: foundUser.name,
          id: foundUser.id
        };
      }
      throw new Error('Invalid username or password.');
    }
  },

  adminLogin: async (username, password, otp) => {
    if (otp !== '123456') {
      throw new Error('Invalid MFA verification code.');
    }
    try {
      const response = await API.post('/login', { username, password });
      const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({ username, role: 'Admin', exp: Math.floor(Date.now() / 1000) + 900 }))}.mockSignature`;
      sessionStorage.setItem('mq_auth_token', token);
      return response.data;
    } catch (error) {
      console.warn('Admin secure login backend failed, using mock...', error.message);
      const users = getMockData('mq_users');
      const foundUser = users.find(u => 
        u.username.toLowerCase() === username.toLowerCase() && 
        (u.password === password || (u.password === 'password' && password === 'admin123') || (u.password === 'admin123' && password === 'password')) && 
        u.role === 'Admin'
      );
      if (foundUser) {
        const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({ username, role: 'Admin', exp: Math.floor(Date.now() / 1000) + 900 }))}.mockSignature`;
        sessionStorage.setItem('mq_auth_token', token);
        return {
          success: true,
          username: foundUser.username,
          role: foundUser.role,
          name: foundUser.name,
          id: foundUser.id,
          token
        };
      }
      throw new Error('Invalid Admin credentials.');
    }
  },

  register: async (userData) => {
    try {
      const response = await API.post('/register', userData);
      return response.data;
    } catch (error) {
      console.warn('Registration backend error, using client-side mock...', error.message);
      const users = getMockData('mq_users');
      
      // Check if user already exists
      if (users.find(u => u.username.toLowerCase() === userData.username.toLowerCase())) {
        throw new Error('Username already exists.');
      }

      let entityId = Date.now();
      // If registering as patient, add to patient list
      if (userData.role === 'Patient') {
        const patients = getMockData('mq_patients');
        const newPatient = {
          patientId: entityId,
          patientName: userData.name,
          age: parseInt(userData.age) || 30,
          gender: userData.gender || 'Other',
          phoneNumber: userData.phoneNumber || '0000000000'
        };
        patients.push(newPatient);
        setMockData('mq_patients', patients);
      } else if (userData.role === 'Doctor') {
        const doctors = getMockData('mq_doctors');
        const departments = getMockData('mq_departments');
        const selectedDept = departments.find(d => d.departmentId === parseInt(userData.departmentId)) || departments[0];
        const newDoctor = {
          doctorId: entityId,
          doctorName: userData.name,
          specialization: userData.specialization || 'General',
          department: selectedDept
        };
        doctors.push(newDoctor);
        setMockData('mq_doctors', doctors);
      }

      const newUser = {
        username: userData.username,
        password: userData.password,
        role: userData.role,
        name: userData.name,
        id: entityId
      };
      
      users.push(newUser);
      setMockData('mq_users', users);
      return { success: true, user: newUser };
    }
  },

  updateProfile: async (role, userId, profileData) => {
    const users = getMockData('mq_users');
    const userIdx = users.findIndex(u => u.id === parseInt(userId) && u.role === role);
    if (userIdx !== -1) {
      users[userIdx].name = profileData.name || users[userIdx].name;
      setMockData('mq_users', users);
      
      if (role === 'Patient') {
        const patients = getMockData('mq_patients');
        const pIdx = patients.findIndex(p => p.patientId === parseInt(userId));
        if (pIdx !== -1) {
          patients[pIdx].patientName = profileData.name || patients[pIdx].patientName;
          patients[pIdx].age = profileData.age ? parseInt(profileData.age) : patients[pIdx].age;
          patients[pIdx].gender = profileData.gender || patients[pIdx].gender;
          patients[pIdx].phoneNumber = profileData.phoneNumber || patients[pIdx].phoneNumber;
          setMockData('mq_patients', patients);
        }
      } else if (role === 'Doctor') {
        const doctors = getMockData('mq_doctors');
        const dIdx = doctors.findIndex(d => d.doctorId === parseInt(userId));
        if (dIdx !== -1) {
          doctors[dIdx].doctorName = profileData.name || doctors[dIdx].doctorName;
          doctors[dIdx].specialization = profileData.specialization || doctors[dIdx].specialization;
          if (profileData.departmentId) {
            const departments = getMockData('mq_departments');
            const dept = departments.find(d => d.departmentId === parseInt(profileData.departmentId));
            if (dept) doctors[dIdx].department = dept;
          }
          setMockData('mq_doctors', doctors);
        }
      }
      return users[userIdx];
    }
    throw new Error('User not found.');
  },

  // Doctors APIs
  getDoctors: async () => {
    try {
      const response = await API.get('/doctors');
      return response.data.map(d => enrichDoctorData(d));
    } catch (error) {
      console.warn('Fetching doctors from backend failed, using mock data...', error.message);
      return getMockData('mq_doctors').map(d => enrichDoctorData(d));
    }
  },

  createDoctor: async (doctorData) => {
    try {
      const response = await API.post('/doctors', doctorData);
      return response.data;
    } catch (error) {
      console.warn('Creating doctor on backend failed, updating mock data...', error.message);
      const doctors = getMockData('mq_doctors');
      const departments = getMockData('mq_departments');
      const selectedDept = departments.find(d => d.departmentId === parseInt(doctorData.departmentId)) || departments[0];
      const newDoctor = {
        doctorId: Date.now(),
        doctorName: doctorData.doctorName,
        specialization: doctorData.specialization,
        department: selectedDept
      };
      doctors.push(newDoctor);
      setMockData('mq_doctors', doctors);
      return newDoctor;
    }
  },

  // Patients APIs
  getPatients: async () => {
    try {
      const response = await API.get('/patients');
      return response.data.map(p => enrichPatientData(p));
    } catch (error) {
      console.warn('Fetching patients from backend failed, using mock data...', error.message);
      return getMockData('mq_patients').map(p => enrichPatientData(p));
    }
  },

  createPatient: async (patientData) => {
    try {
      const response = await API.post('/patients', patientData);
      return response.data;
    } catch (error) {
      console.warn('Creating patient on backend failed, updating mock data...', error.message);
      const patients = getMockData('mq_patients');
      const newPatient = {
        patientId: Date.now(),
        ...patientData
      };
      patients.push(newPatient);
      setMockData('mq_patients', patients);
      return newPatient;
    }
  },

  // Appointments APIs
  getAppointments: async () => {
    try {
      const response = await API.get('/appointments');
      return response.data.map(a => ({
        ...a,
        patient: enrichPatientData(a.patient),
        doctor: enrichDoctorData(a.doctor)
      }));
    } catch (error) {
      console.warn('Fetching appointments from backend failed, using mock data...', error.message);
      return getMockData('mq_appointments').map(a => ({
        ...a,
        patient: enrichPatientData(a.patient),
        doctor: enrichDoctorData(a.doctor)
      }));
    }
  },

  createAppointment: async (appointmentData) => {
    try {
      const response = await API.post('/appointments', appointmentData);
      return response.data;
    } catch (error) {
      console.warn('Creating appointment on backend failed, updating mock data...', error.message);
      const appointments = getMockData('mq_appointments');
      const patients = getMockData('mq_patients');
      const doctors = getMockData('mq_doctors');
      
      const foundPatient = patients.find(p => p.patientId === parseInt(appointmentData.patientId)) || patients[0];
      const foundDoctor = doctors.find(d => d.doctorId === parseInt(appointmentData.doctorId)) || doctors[0];

      const newApp = {
        appointmentId: Date.now(),
        appointmentDate: appointmentData.appointmentDate,
        appointmentTime: appointmentData.appointmentTime,
        status: 'Booked',
        patient: foundPatient,
        doctor: foundDoctor,
        priority: appointmentData.priority || 'Normal',
        notes: ''
      };
      appointments.push(newApp);
      setMockData('mq_appointments', appointments);

      // Automatically enqueue patient in queue list when booking
      const queues = getMockData('mq_queue');
      const queueNumber = `Q-${Math.floor(100 + Math.random() * 900)}`;
      const newQueueEntry = {
        queueId: Date.now(),
        queueNumber,
        status: 'WAITING',
        priority: appointmentData.priority || 'Normal',
        appointment: newApp
      };
      queues.push(newQueueEntry);
      setMockData('mq_queue', queues);

      // Add notifications
      await apiService.addNotification('Patient', foundPatient.patientId, `📅 Appointment booked with ${foundDoctor.doctorName} on ${appointmentData.appointmentDate} @ ${appointmentData.appointmentTime}.`);
      await apiService.addNotification('Doctor', foundDoctor.doctorId, `📋 New appointment assigned: ${foundPatient.patientName} on ${appointmentData.appointmentDate} @ ${appointmentData.appointmentTime}.`);

      return newApp;
    }
  },

  updateAppointmentStatus: async (appointmentId, status, notes = '') => {
    try {
      const response = await API.put(`/appointments/${appointmentId}/status`, null, { params: { status, notes } });
      return response.data;
    } catch (error) {
      console.warn('Updating appointment status on backend failed, using mock...', error.message);
      const appointments = getMockData('mq_appointments');
      const idx = appointments.findIndex(a => a.appointmentId === parseInt(appointmentId));
      if (idx !== -1) {
        appointments[idx].status = status;
        if (notes) appointments[idx].notes = notes;
        setMockData('mq_appointments', appointments);

        const app = appointments[idx];
        if (status === 'Cancelled') {
          await apiService.addNotification('Patient', app.patient?.patientId, `❌ Your appointment with ${app.doctor?.doctorName} on ${app.appointmentDate} has been CANCELLED.`);
          await apiService.addNotification('Doctor', app.doctor?.doctorId, `⚠️ Appointment cancelled: ${app.patient?.patientName} on ${app.appointmentDate}.`);
        } else if (status === 'Completed') {
          await apiService.addNotification('Patient', app.patient?.patientId, `✅ Consultation completed with ${app.doctor?.doctorName}. Prescription notes added.`);
        }

        return appointments[idx];
      }
      throw new Error('Appointment not found.');
    }
  },

  // Queue APIs
  getQueue: async () => {
    try {
      const response = await API.get('/queue');
      return response.data.map(entry => ({
        ...entry,
        appointment: entry.appointment ? {
          ...entry.appointment,
          patient: enrichPatientData(entry.appointment.patient),
          doctor: enrichDoctorData(entry.appointment.doctor)
        } : null
      }));
    } catch (error) {
      console.warn('Fetching queue entries from backend failed, using mock data...', error.message);
      return getMockData('mq_queue').map(entry => ({
        ...entry,
        appointment: entry.appointment ? {
          ...entry.appointment,
          patient: enrichPatientData(entry.appointment.patient),
          doctor: enrichDoctorData(entry.appointment.doctor)
        } : null
      }));
    }
  },

  createQueueEntry: async (queueEntryData) => {
    try {
      const response = await API.post('/queue', queueEntryData);
      return response.data;
    } catch (error) {
      console.warn('Creating queue entry on backend failed, updating mock data...', error.message);
      const queues = getMockData('mq_queue');
      const appointments = getMockData('mq_appointments');
      const foundApp = appointments.find(a => a.appointmentId === parseInt(queueEntryData.appointmentId)) || appointments[0];
      
      const newEntry = {
        queueId: Date.now(),
        queueNumber: queueEntryData.queueNumber || `Q-${Math.floor(100 + Math.random() * 900)}`,
        status: queueEntryData.status || 'WAITING',
        appointment: foundApp
      };
      queues.push(newEntry);
      setMockData('mq_queue', queues);
      return newEntry;
    }
  },

  updateQueueStatus: async (queueId, status, notes = '') => {
    try {
      const response = await API.put(`/queue/${queueId}/status`, null, { params: { status, notes } });
      return response.data;
    } catch (error) {
      console.warn('Updating queue status on backend failed, using mock...', error.message);
      const queues = getMockData('mq_queue');
      const idx = queues.findIndex(q => q.queueId === parseInt(queueId));
      if (idx !== -1) {
        queues[idx].status = status;
        setMockData('mq_queue', queues);

        const app = queues[idx].appointment;
        if (app) {
          const appStatus = status === 'ACTIVE' ? 'In Progress' : status === 'COMPLETED' ? 'Completed' : status === 'SKIPPED' ? 'Cancelled' : 'Scheduled';
          await apiService.updateAppointmentStatus(app.appointmentId, appStatus, notes);

          if (status === 'ACTIVE') {
            await apiService.addNotification('Patient', app.patient?.patientId, `🔔 It is your turn! Please proceed to ${app.doctor?.doctorName}'s cabin now.`);
            
            const waitingForDoc = queues.filter(q => q.status === 'WAITING' && q.appointment?.doctor?.doctorId === app.doctor?.doctorId).sort((a,b) => a.queueId - b.queueId);
            if (waitingForDoc.length > 0) {
              await apiService.addNotification('Patient', waitingForDoc[0].appointment?.patient?.patientId, `⏰ Prepare for check-in: You are next in line for ${app.doctor?.doctorName}.`);
            }
          }
        }
        return queues[idx];
      }
      throw new Error('Queue entry not found.');
    }
  },

  updateQueuePriority: async (queueId, priority) => {
    const queues = getMockData('mq_queue');
    const idx = queues.findIndex(q => q.queueId === parseInt(queueId));
    if (idx !== -1) {
      queues[idx].priority = priority;
      if (queues[idx].appointment) {
        queues[idx].appointment.priority = priority;
        
        const appointments = getMockData('mq_appointments');
        const appIdx = appointments.findIndex(a => a.appointmentId === queues[idx].appointment.appointmentId);
        if (appIdx !== -1) {
          appointments[appIdx].priority = priority;
          setMockData('mq_appointments', appointments);
        }
      }
      setMockData('mq_queue', queues);
      return queues[idx];
    }
    throw new Error('Queue entry not found.');
  },

  // Department APIs
  getDepartments: async () => {
    try {
      const response = await API.get('/departments');
      return response.data;
    } catch (error) {
      console.warn('Fetching departments from backend failed, using mock data...', error.message);
      return getMockData('mq_departments');
    }
  },

  createDepartment: async (deptData) => {
    try {
      const response = await API.post('/departments', deptData);
      return response.data;
    } catch (error) {
      console.warn('Creating department on backend failed, updating mock data...', error.message);
      const departments = getMockData('mq_departments');
      const newDept = {
        departmentId: Date.now(),
        departmentName: deptData.departmentName
      };
      departments.push(newDept);
      setMockData('mq_departments', departments);
      return newDept;
    }
  },

  deleteDepartment: async (departmentId) => {
    const departments = getMockData('mq_departments');
    const updated = departments.filter(d => d.departmentId !== parseInt(departmentId));
    setMockData('mq_departments', updated);
    return { success: true };
  },

  // Doctor Settings & Edits
  updateDoctor: async (doctorId, doctorData) => {
    const doctors = getMockData('mq_doctors');
    const idx = doctors.findIndex(d => d.doctorId === parseInt(doctorId));
    if (idx !== -1) {
      const departments = getMockData('mq_departments');
      const dept = departments.find(d => d.departmentId === parseInt(doctorData.departmentId));
      if (dept) {
        doctors[idx].department = dept;
      }
      doctors[idx].doctorName = doctorData.doctorName || doctors[idx].doctorName;
      doctors[idx].specialization = doctorData.specialization || doctors[idx].specialization;
      setMockData('mq_doctors', doctors);
      return doctors[idx];
    }
    throw new Error('Doctor not found.');
  },

  updateDoctorAvailability: async (doctorId, availabilityData) => {
    const doctors = getMockData('mq_doctors');
    const idx = doctors.findIndex(d => d.doctorId === parseInt(doctorId));
    if (idx !== -1) {
      doctors[idx].availableDays = availabilityData.availableDays;
      doctors[idx].availableTimeSlots = availabilityData.availableTimeSlots;
      setMockData('mq_doctors', doctors);
      return doctors[idx];
    }
    throw new Error('Doctor not found.');
  },

  // Feedback & Ratings
  submitFeedback: async (feedbackData) => {
    const feedbacks = JSON.parse(localStorage.getItem('mq_feedback') || '[]');
    const newFeedback = {
      feedbackId: Date.now(),
      appointmentId: parseInt(feedbackData.appointmentId),
      patientId: parseInt(feedbackData.patientId),
      patientName: feedbackData.patientName,
      doctorId: parseInt(feedbackData.doctorId),
      doctorName: feedbackData.doctorName,
      rating: parseInt(feedbackData.rating),
      comments: feedbackData.comments,
      date: new Date().toLocaleDateString('en-IN')
    };
    feedbacks.push(newFeedback);
    localStorage.setItem('mq_feedback', JSON.stringify(feedbacks));
    return newFeedback;
  },

  getFeedback: async () => {
    return JSON.parse(localStorage.getItem('mq_feedback') || '[]');
  },

  // Notification System APIs
  getNotifications: async () => {
    let notifications = JSON.parse(localStorage.getItem('mq_notifications') || '[]');
    if (notifications.length === 0) {
      notifications = [
        { id: 1, role: 'Admin', userId: 999, message: '🚨 Emergency broadcast system initialized.', timestamp: new Date().toLocaleTimeString(), date: new Date().toLocaleDateString('en-IN'), read: false },
        { id: 2, role: 'Doctor', userId: 1, message: '📅 Welcome back! Check your consultation list for today.', timestamp: new Date().toLocaleTimeString(), date: new Date().toLocaleDateString('en-IN'), read: false }
      ];
      localStorage.setItem('mq_notifications', JSON.stringify(notifications));
    }
    return notifications;
  },

  addNotification: async (role, userId, message) => {
    const notifications = JSON.parse(localStorage.getItem('mq_notifications') || '[]');
    const newNotif = {
      id: Date.now() + Math.random(),
      role,
      userId: userId ? parseInt(userId) : null,
      message,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString('en-IN'),
      read: false
    };
    notifications.unshift(newNotif);
    localStorage.setItem('mq_notifications', JSON.stringify(notifications));
    return newNotif;
  },

  markNotificationsAsRead: async (role, userId) => {
    const notifications = JSON.parse(localStorage.getItem('mq_notifications') || '[]');
    const updated = notifications.map(n => {
      if (n.role === role && (userId === null || String(n.userId) === String(userId))) {
        return { ...n, read: true };
      }
      return n;
    });
    localStorage.setItem('mq_notifications', JSON.stringify(updated));
    return updated;
  }
};
