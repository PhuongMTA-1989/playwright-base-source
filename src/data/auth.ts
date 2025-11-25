import { ValidationTestCaseItem } from '../types/data'

export const baseAccount = {
  name: 'Test User1',
  email: 'user@user.com',
  password: 'secret',
}

export const LOGIN_VALIDATION_TEST_CASES: ValidationTestCaseItem[] = [
  {
    name: 'Submit with empty form',
    ignoreFillForm: true,
    payload: {
      email: '',
      password: '',
    },
    errors: ['Email must be a valid email address', 'Password is required'],
    shouldWaitForApiResponse: false,
  },
  {
    name: 'invalid credentials',
    shouldWaitForApiResponse: true,
    payload: {
      email: 'invalid@email.com',
      password: 'wrongpassword',
    },
    errors: ['The provided credentials are incorrect.'],
  },
]
