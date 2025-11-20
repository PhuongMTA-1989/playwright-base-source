import { DataGeneratorService } from '../services/DataGeneratorService'
import { ValidationTestCaseItem } from '../types/data'

export const SIGNUP_VALIDATION_TEST_CASES: ValidationTestCaseItem[] = [
  {
    name: 'Submit with empty form',
    ignoreFillForm: true,
    payload: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    errors: [
      'Name is required',
      'Email must be a valid email address',
      'Password must be at least 6 character(s)',
      'Confirm Password must be at least 6 character(s)',
    ],
  },
  {
    name: 'email and password',
    payload: {
      email: DataGeneratorService.generateInvalidEmail(),
      confirmPassword: 'differentPassword',
    },
    errors: ["Passwords don't match", 'Email must be a valid email address'],
  },
  {
    name: 'duplicate email',
    shouldWaitForApiResponse: true,
    payload: {
      ...DataGeneratorService.generateUserCredentials(),
      email: 'ducxinh001@yopmail.com',
    },
    errors: ['The email has already been taken.'],
  },
  {
    name: 'min-length',
    payload: {
      password: '123',
      confirmPassword: '123',
    },
    errors: [
      'Password must be at least 6 character(s)',
      'Confirm Password must be at least 6 character(s)',
    ],
  },
  {
    name: 'max-length',
    payload: {
      name: 'Test'.repeat(256 / 4).slice(0, 256),
      email: DataGeneratorService.generateEmailWithLength('test', 256),
      password: 'Test'.repeat(256 / 4).slice(0, 256),
      confirmPassword: 'Test'.repeat(256 / 4).slice(0, 256),
    },
    errors: [
      'Name must be at most 255 character(s)',
      'Email must be at most 255 character(s)',
      'Password must be at most 255 character(s)',
      'Confirm Password must be at most 255 character(s)',
      //
    ],
  },
]
