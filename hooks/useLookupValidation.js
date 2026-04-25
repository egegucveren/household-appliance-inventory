import { useRef, useState } from 'react';

// Adds simple browser-backed validation styling for the serial number lookup forms.
export default function useLookupValidation() {
  const formRef = useRef(null);
  const [wasValidated, setWasValidated] = useState(false);

  // Turns on invalid field styling once the user has interacted with the lookup field.
  function handleBlur(event) {
    if (event.target.value) {
      setWasValidated(true);
    }
  }

  // Prevents invalid lookup submissions and lets the browser show the field message.
  function prepareSubmit() {
    setWasValidated(true);

    if (!formRef.current) {
      return true;
    }

    if (formRef.current.checkValidity()) {
      return true;
    }

    formRef.current.reportValidity();
    return false;
  }

  return {
    formRef,
    wasValidated,
    handleBlur,
    prepareSubmit
  };
}
