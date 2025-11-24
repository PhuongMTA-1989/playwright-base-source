import { ValidationTestCaseItem } from '../types/data'
import path from 'path'

export const validFormData = {
  username: 'testuser123',
  email: 'testuser@example.com',
  bio: 'This is a test bio with sufficient length for validation purposes.',
  gender: 'male',
  role: 'user',
  contactMethod: 'email',
  nativeDob: '1990-01-15',
  libDob: new Date('2025-11-15'), // Use current month for simplified calendar picker
  profilePicture: path.join(__dirname, '../assets/image-1.jpg'),
}

export const FORM_VALIDATION_TEST_CASES: ValidationTestCaseItem[] = [
  {
    name: 'Submit with empty form',
    ignoreFillForm: true,
    payload: {},
    errors: [
      'Username must be at least 2 characters',
      'Email is required',
      'Bio must be at least 10 characters',
      'Please select a gender',
      'Please select a role',
      'Please select a contact method',
      'You must accept the terms and conditions',
      'Date of birth is required',
    ],
    shouldWaitForApiResponse: false,
  },
  {
    name: 'Submit with invalid email',
    payload: {
      username: 'testuser',
      email: 'invalid-email',
      bio: 'This is a valid bio',
      gender: 'male',
      role: 'user',
      contactMethod: 'email',
      termsAccepted: true,
      nativeDob: '2000-01-15',
      libDob: new Date('2025-11-10'),
    },
    errors: ['Invalid email address'],
    shouldWaitForApiResponse: false,
  },
  {
    name: 'Submit with short username',
    payload: {
      username: 'a',
      email: 'test@example.com',
      bio: 'This is a valid bio',
      gender: 'female',
      role: 'admin',
      contactMethod: 'phone',
      termsAccepted: true,
      nativeDob: '2000-01-15',
      libDob: new Date('2025-11-12'),
    },
    errors: ['Username must be at least 2 characters'],
    shouldWaitForApiResponse: false,
  },
  {
    name: 'Submit with short bio',
    payload: {
      username: 'testuser',
      email: 'test@example.com',
      bio: 'Short',
      gender: 'other',
      role: 'guest',
      contactMethod: 'sms',
      termsAccepted: true,
      nativeDob: '2000-01-15',
      libDob: new Date('2025-11-20'),
    },
    errors: ['Bio must be at least 10 characters'],
    shouldWaitForApiResponse: false,
  },
  {
    name: 'Submit without accepting terms',
    payload: {
      username: 'testuser',
      email: 'test@example.com',
      bio: 'This is a valid bio with enough characters',
      gender: 'male',
      role: 'user',
      contactMethod: 'email',
      termsAccepted: false,
      nativeDob: '2000-01-15',
      libDob: new Date('2025-11-18'),
    },
    errors: ['You must accept the terms and conditions'],
    shouldWaitForApiResponse: false,
  },
]

