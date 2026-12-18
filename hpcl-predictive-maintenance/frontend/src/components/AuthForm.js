import React from 'react';
import Brand from './Brand';

export const inputClass =
  'block w-full rounded-md border-0 py-1.5 px-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-hpcl-blue-600 sm:text-sm sm:leading-6';

export const Field = ({ id, label, children }) => (
  <div>
    <label htmlFor={id} className="block text-md font-bold leading-6 text-gray-900">{label}</label>
    <div className="mt-2">{children}</div>
  </div>
);

// Shared layout for the Login and Register pages.
const AuthForm = ({ title, submitLabel, onSubmit, busy, error, footer, children }) => (
  <div className="flex flex-col justify-center px-6 py-12 lg:px-8">
    <div className="sm:mx-auto sm:w-full sm:max-w-sm">
      <Brand onLight className="justify-center" />
      <h2 className="mt-10 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">{title}</h2>
    </div>

    <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
      <form className="space-y-6" onSubmit={onSubmit}>
        {children}
        {error && <div role="alert" className="text-md text-red-600">{error}</div>}
        <button
          type="submit"
          disabled={busy}
          className="flex w-full justify-center rounded-md bg-hpcl-orange px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-hpcl-orange-700 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hpcl-orange"
        >
          {busy ? 'Please wait…' : submitLabel}
        </button>
      </form>

      <div className="mt-10 text-center text-sm text-gray-500">{footer}</div>
    </div>
  </div>
);

export default AuthForm;
