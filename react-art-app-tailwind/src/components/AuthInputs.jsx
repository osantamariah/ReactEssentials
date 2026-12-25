import { useState } from 'react';

const FormField = ({ label, invalid, type, value, onChange }) => (
  <div className="m-0">
    <label
      className={`block mb-2 text-sm font-bold tracking-widest uppercase ${invalid ? 'text-red-400' : 'text-gray-500'}`}
    >
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      className={`w-full px-4 py-3 leading-normal bg-gray-300 text-gray-700 border border-transparent rounded shadow-sm ${invalid ? 'bg-red-200 text-red-500 border-red-500' : ''}`}
    />
    {invalid && (
      <p className="mt-1 text-xs text-red-400">
        {label === 'Email' ? 'Please enter a valid email.' : 'Password must be at least 6 characters.'}
      </p>
    )}
  </div>
);

export default function AuthInputs() {
  const [enteredEmail, setEnteredEmail] = useState('');
  const [enteredPassword, setEnteredPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleInputChange(identifier, value) {
    if (identifier === 'email') {
      setEnteredEmail(value);
    } else {
      setEnteredPassword(value);
    }
  }

  function handleCreateAccount() {
    setSubmitted(true);
    const emailNotValid = !enteredEmail.includes('@');
    const passwordNotValid = enteredPassword.trim().length < 6;
    if (emailNotValid || passwordNotValid) {
      return;
    }
    alert('Account created!');
  }

  const emailNotValid = submitted && !enteredEmail.includes('@');
  const passwordNotValid = submitted && enteredPassword.trim().length < 6;

  return (
    <div className="w-full max-w-md p-8 mx-auto rounded-lg shadow-sm bg-linear-to-b from-[#474232] to-[#28271c] text-white">
      <div className="flex flex-col gap-2 mb-6">
        <FormField
          label="Email"
          invalid={emailNotValid}
          type="email"
          value={enteredEmail}
          onChange={(event) => handleInputChange('email', event.target.value)}
        />
        <FormField
          label="Password"
          invalid={passwordNotValid}
          type="password"
          value={enteredPassword}
          onChange={(event) => handleInputChange('password', event.target.value)}
        />
      </div>
      <button
        type="button"
        onClick={handleCreateAccount}
        className="px-8 py-4 font-semibold uppercase rounded border-0 text-gray-800 bg-[#f0b322] hover:bg-[#f0920e] w-full"
      >
        Create a new account
      </button>
    </div>
  );
}
