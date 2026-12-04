import { Department, Doctor } from '../types';
import doctorVanceImg from '../assets/images/doctor_evelyn_vance_1796366638518.jpg';
import doctorSterlingImg from '../assets/images/doctor_marcus_sterling_1796366638240.jpg';
import doctorMansoorImg from '../assets/images/doctor_sarah_almansoor_1796366637927.jpg';
import doctorChenImg from '../assets/images/doctor_liam_chen_1796366639698.jpg';

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: 'cardiology',
    name: 'Cardiology & Heart Care',
    description: 'Comprehensive cardiovascular care including cardiac diagnostics, interventional catheterization, electrophysiology, and advanced heart failure treatment.',
    icon: 'HeartPulse',
    headOfDept: 'Dr. Evelyn Vance, MD, FACC',
    phoneExtension: 'Ext. 401',
    bedCapacity: 45,
    services: [
      'Coronary Angiography & Stenting',
      'Echocardiography & Stress Testing',
      'Pacemaker & ICD Implantation',
      'Cardiovascular Rehabilitation',
      'Arrhythmia & Valve Disease Clinic'
    ]
  },
  {
    id: 'neurology',
    name: 'Neurology & Neurosurgery',
    description: 'Cutting-edge neuroscience department providing rapid stroke intervention, epilepsy monitoring, spine surgery, and neurodegenerative disease treatment.',
    icon: 'Brain',
    headOfDept: 'Dr. Marcus Sterling, MD, PhD',
    phoneExtension: 'Ext. 415',
    bedCapacity: 38,
    services: [
      'Comprehensive Stroke Center',
      'Epilepsy Monitoring & Surgery',
      'Micro-Neurosurgical Procedures',
      'Parkinson\'s & Movement Disorder Unit',
      'Neuro-Rehabilitation & EMG'
    ]
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics & Joint Care',
    description: 'Advanced musculoskeletal medicine offering minimally invasive joint replacement, arthroscopic sports medicine, spine alignment, and trauma reconstruction.',
    icon: 'Bone',
    headOfDept: 'Dr. Sarah Al-Mansoor, MD, FAAOS',
    phoneExtension: 'Ext. 422',
    bedCapacity: 50,
    services: [
      'Robotic Knee & Hip Arthroplasty',
      'Arthroscopic Shoulder & Knee Surgery',
      'Spine Fusion & Disc Replacement',
      'Pediatric Orthopedic Assessment',
      'Sports Injury Rapid Recovery Program'
    ]
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics & Neonatology',
    description: 'Compassionate pediatric healthcare spanning newborn intensive care (Level III NICU), adolescent medicine, pediatric subspecialties, and developmental care.',
    icon: 'Baby',
    headOfDept: 'Dr. Liam Chen, MD, FAAP',
    phoneExtension: 'Ext. 430',
    bedCapacity: 42,
    services: [
      'Level III Neonatal Intensive Care',
      'Pediatric Critical Care (PICU)',
      'Developmental & Behavioral Assessment',
      'Childhood Immunization Schedules',
      'Pediatric Allergy & Pulmonology'
    ]
  },
  {
    id: 'oncology',
    name: 'Oncology & Cancer Center',
    description: 'Multi-disciplinary cancer therapy center delivering targeted chemotherapy, stereotactic radiation oncology, surgical oncology, and genomic precision medicine.',
    icon: 'Activity',
    headOfDept: 'Dr. Maya Lin-Siddiqui, MD',
    phoneExtension: 'Ext. 448',
    bedCapacity: 36,
    services: [
      'Immunotherapy & Targeted Molecular Biologics',
      'Linear Accelerator Radiotherapy',
      'Comprehensive Breast Health Center',
      'Hematologic Malignancy Infusion',
      'Palliative & Supportive Cancer Care'
    ]
  },
  {
    id: 'general-surgery',
    name: 'General & Minimally Invasive Surgery',
    description: 'State-of-the-art operating theater complex specializing in laparoscopic abdominal surgery, surgical oncology, hernia repair, and complex trauma surgery.',
    icon: 'Syringe',
    headOfDept: 'Dr. David Robertson, MD, FACS',
    phoneExtension: 'Ext. 455',
    bedCapacity: 60,
    services: [
      'Laparoscopic & Robotic Gastrointestinal Surgery',
      'Minimally Invasive Hernia Repair',
      'Bariatric & Metabolic Weight Surgery',
      'Thyroid & Endocrine Surgery',
      '24/7 Acute Surgical Emergency Team'
    ]
  },
  {
    id: 'dermatology',
    name: 'Dermatology & Skin Science',
    description: 'Clinical and procedural dermatology diagnosing complex skin disorders, Mohs micrographic surgery, pediatric skin conditions, and aesthetic restorations.',
    icon: 'Sparkles',
    headOfDept: 'Dr. Elena Rostova, MD, FAAD',
    phoneExtension: 'Ext. 462',
    bedCapacity: 15,
    services: [
      'Mohs Micrographic Skin Cancer Surgery',
      'Psoriasis & Biologics Clinic',
      'Allergy Patch Testing & Eczema Care',
      'Pediatric Dermatology Care',
      'Laser & Phototherapy Treatment'
    ]
  },
  {
    id: 'radiology',
    name: 'Diagnostic Radiology & Imaging',
    description: 'Ultra-modern medical imaging featuring 3-Tesla MRI, 256-Slice CT scanning, digital 3D mammography, high-resolution ultrasound, and interventional radiology.',
    icon: 'Scan',
    headOfDept: 'Dr. Kenneth Thorne, MD, FACR',
    phoneExtension: 'Ext. 470',
    bedCapacity: 20,
    services: [
      '3.0T High-Resolution Multi-parametric MRI',
      'Ultra-Low-Dose 256-Slice Cardiac CT',
      '3D Automated Breast Tomosynthesis',
      'Ultrasound-Guided Biopsies',
      'Vascular Interventional Fluoroscopy'
    ]
  },
  {
    id: 'emergency',
    name: 'Emergency & Acute Trauma Care',
    description: 'Accredited Level 1 Trauma Center operational 24/7/365 with dedicated resuscitation suites, trauma surgical bays, and adult & pediatric triage stations.',
    icon: 'Ambulance',
    headOfDept: 'Dr. Julian Ross, MD, FACEP',
    phoneExtension: 'Ext. 911',
    bedCapacity: 75,
    services: [
      '24/7 Rapid Door-to-Balloon Cardiac Intervention',
      'Acute Stroke Thrombolysis Protocol',
      'Trauma Resuscitation & Helipad Service',
      'Pediatric Emergency Stabilization',
      'Critical Care Observation Unit'
    ]
  }
];

export const INITIAL_DOCTORS: Doctor[] = [
  {
    id: 'doc-vance',
    name: 'Dr. Evelyn Vance, MD',
    department: 'Cardiology & Heart Care',
    specialty: 'Interventional Cardiology & Valvular Disease',
    qualifications: 'MD (Harvard), FACC, Board Certified in Cardiovascular Diseases',
    experienceYears: 18,
    consultationFee: 160,
    rating: 4.95,
    reviewCount: 342,
    availableDays: 'Monday - Thursday',
    availableHours: '09:00 AM - 04:00 PM',
    image: doctorVanceImg,
    bio: 'Dr. Vance serves as Director of Cardiovascular Services at Verdant Care. She has pioneered minimally invasive transcatheter aortic valve procedures and has published over 40 peer-reviewed papers.',
    isActive: true
  },
  {
    id: 'doc-sterling',
    name: 'Dr. Marcus Sterling, MD, PhD',
    department: 'Neurology & Neurosurgery',
    specialty: 'Cerebrovascular Surgery & Complex Spine',
    qualifications: 'MD, PhD (Johns Hopkins), Fellowship in Micro-Neurosurgery',
    experienceYears: 16,
    consultationFee: 180,
    rating: 4.92,
    reviewCount: 285,
    availableDays: 'Tuesday - Friday',
    availableHours: '10:00 AM - 05:00 PM',
    image: doctorSterlingImg,
    bio: 'Lead neurosurgeon with dual certification in cerebral revascularization and robotic spinal instrumentation. Dedicated to preserving neurological function through precision navigation.',
    isActive: true
  },
  {
    id: 'doc-mansoor',
    name: 'Dr. Sarah Al-Mansoor, MD',
    department: 'Orthopedics & Joint Care',
    specialty: 'Robotic Arthroplasty & Sports Medicine',
    qualifications: 'MD (Stanford), FAAOS, Fellow of Sports Medicine Orthopedics',
    experienceYears: 14,
    consultationFee: 150,
    rating: 4.98,
    reviewCount: 410,
    availableDays: 'Monday, Wednesday, Friday',
    availableHours: '08:30 AM - 03:30 PM',
    image: doctorMansoorImg,
    bio: 'Renowned orthopedic surgeon specializing in computer-navigated total joint reconstruction and anterior cruciate ligament (ACL) repair for collegiate athletes.',
    isActive: true
  },
  {
    id: 'doc-chen',
    name: 'Dr. Liam Chen, MD, FAAP',
    department: 'Pediatrics & Neonatology',
    specialty: 'Pediatric Pulmonology & Neonatal Medicine',
    qualifications: 'MD (Columbia), FAAP, Board Certified in Pediatric Critical Care',
    experienceYears: 12,
    consultationFee: 120,
    rating: 4.97,
    reviewCount: 512,
    availableDays: 'Monday - Friday',
    availableHours: '09:00 AM - 04:30 PM',
    image: doctorChenImg,
    bio: 'Gentle, family-centered pediatrician committed to healthy child growth, pediatric respiratory wellness, and preventative early childhood health screenings.',
    isActive: true
  },
  {
    id: 'doc-lin',
    name: 'Dr. Maya Lin-Siddiqui, MD',
    department: 'Oncology & Cancer Center',
    specialty: 'Medical Oncology & Molecular Targeted Therapy',
    qualifications: 'MD (UCSF), Clinical Fellowship in Precision Oncology',
    experienceYears: 15,
    consultationFee: 175,
    rating: 4.94,
    reviewCount: 220,
    availableDays: 'Monday - Thursday',
    availableHours: '09:30 AM - 04:00 PM',
    image: '',
    bio: 'Dedicated oncologist focused on personalized genomic targeted immunotherapies, leading innovative clinical protocols with compassionate patient-centric guidance.',
    isActive: true
  },
  {
    id: 'doc-robertson',
    name: 'Dr. David Robertson, MD, FACS',
    department: 'General & Minimally Invasive Surgery',
    specialty: 'Advanced Laparoscopic & Bariatric Surgery',
    qualifications: 'MD (Penn Medicine), FACS, Fellow of American Society of Metabolic Surgery',
    experienceYears: 20,
    consultationFee: 165,
    rating: 4.91,
    reviewCount: 310,
    availableDays: 'Tuesday, Thursday, Friday',
    availableHours: '08:00 AM - 02:00 PM',
    image: '',
    bio: 'Senior surgical consultant specializing in robotic gastrointestinal resections and single-incision laparoscopy, minimizing postoperative recovery times.',
    isActive: true
  },
  {
    id: 'doc-rostova',
    name: 'Dr. Elena Rostova, MD',
    department: 'Dermatology & Skin Science',
    specialty: 'Mohs Surgery & Complex Medical Dermatology',
    qualifications: 'MD (Northwestern), FAAD, Fellowship in Cutaneous Oncology',
    experienceYears: 11,
    consultationFee: 135,
    rating: 4.96,
    reviewCount: 278,
    availableDays: 'Monday, Tuesday, Thursday',
    availableHours: '09:00 AM - 05:00 PM',
    image: '',
    bio: 'Expert in micrographic skin cancer surgery, inflammatory skin conditions, autoimmune skin diseases, and advanced photodynamic light treatments.',
    isActive: true
  },
  {
    id: 'doc-thorne',
    name: 'Dr. Kenneth Thorne, MD',
    department: 'Diagnostic Radiology & Imaging',
    specialty: 'Cardiovascular & Musculoskeletal MRI',
    qualifications: 'MD (Yale), FACR, Fellowship in Body Imaging & Interventional Radiology',
    experienceYears: 17,
    consultationFee: 140,
    rating: 4.90,
    reviewCount: 195,
    availableDays: 'Monday - Friday',
    availableHours: '08:00 AM - 06:00 PM',
    image: '',
    bio: 'Chief Radiologist leading diagnostic interpretation across 3T MRI, dual-energy spectral CT, and ultrasound-guided targeted interventional diagnostics.',
    isActive: true
  },
  {
    id: 'doc-ross',
    name: 'Dr. Julian Ross, MD, FACEP',
    department: 'Emergency & Acute Trauma Care',
    specialty: 'Emergency Medicine & Critical Care Resuscitation',
    qualifications: 'MD (Emory), FACEP, Resuscitation Fellowship',
    experienceYears: 19,
    consultationFee: 190,
    rating: 4.97,
    reviewCount: 620,
    availableDays: '24/7 On-Call Rotation',
    availableHours: 'Round-the-Clock Emergency',
    image: '',
    bio: 'Medical Director of Emergency Services supervising trauma resuscitation, toxicological emergencies, and rapid disaster preparedness at Verdant Care.',
    isActive: true
  },
  {
    id: 'doc-ananya',
    name: 'Dr. Ananya Sharma, MD',
    department: 'Cardiology & Heart Care',
    specialty: 'Electrophysiology & Heart Rhythm Disorders',
    qualifications: 'MD (Duke), Heart Rhythm Society Fellow (FHRS)',
    experienceYears: 13,
    consultationFee: 155,
    rating: 4.93,
    reviewCount: 215,
    availableDays: 'Tuesday, Wednesday, Saturday',
    availableHours: '09:00 AM - 03:00 PM',
    image: '',
    bio: 'Specialist in 3D cardiac mapping, catheter ablation for atrial fibrillation, and physiological conduction system pacing for heart failure patients.',
    isActive: true
  },
  {
    id: 'doc-garcia',
    name: 'Dr. Mateo Garcia, MD',
    department: 'Orthopedics & Joint Care',
    specialty: 'Hand, Wrist & Microsurgical Reconstruction',
    qualifications: 'MD (Baylor), ASSH Fellow in Hand and Upper Extremity',
    experienceYears: 10,
    consultationFee: 145,
    rating: 4.89,
    reviewCount: 168,
    availableDays: 'Monday, Thursday, Friday',
    availableHours: '09:30 AM - 04:30 PM',
    image: '',
    bio: 'Focuses on intricate nerve repair, carpal tunnel endoscopic release, microvascular reconstruction, and acute sports wrist injuries.',
    isActive: true
  },
  {
    id: 'doc-zimmerman',
    name: 'Dr. Hannah Zimmerman, MD',
    department: 'Pediatrics & Neonatology',
    specialty: 'General Pediatrics & Adolescent Medicine',
    qualifications: 'MD (Vanderbilt), Board Certified in General Pediatrics',
    experienceYears: 8,
    consultationFee: 110,
    rating: 4.96,
    reviewCount: 280,
    availableDays: 'Tuesday - Saturday',
    availableHours: '08:30 AM - 03:30 PM',
    image: '',
    bio: 'Passionate about preventive wellness, neurodevelopmental milestones, nutrition counseling, and holistic adolescent physical and mental health.',
    isActive: true
  }
];
