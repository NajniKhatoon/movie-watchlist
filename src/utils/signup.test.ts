import { validateSignUp } from './validation';

describe('validateSignUp', () => {
  it('accepts a valid email and strong password', () => {
    expect(validateSignUp('sam_1', 'sam@example.com', 'Secret1!', 'Secret1!')).toEqual({});
  });
  it('rejects a bad email and weak password', () => {
    const errors = validateSignUp('sam_1', 'sam@nodot', 'password', 'password');
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
  });
});
