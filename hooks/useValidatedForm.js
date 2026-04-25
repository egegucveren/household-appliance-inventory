import { useEffect, useRef, useState } from 'react';

// Adds the same validation styling and date checks that the original frontend used.
export default function useValidatedForm({ purchaseDate = '', warrantyExpirationDate = '' } = {}) {
  const formRef = useRef(null);
  const warrantyDateRef = useRef(null);
  const [wasValidated, setWasValidated] = useState(false);

  // Keeps the warranty field validity message aligned with the purchase date.
  function validateDates() {
    if (!warrantyDateRef.current) {
      return true;
    }

    if (purchaseDate && warrantyExpirationDate && warrantyExpirationDate <= purchaseDate) {
      warrantyDateRef.current.setCustomValidity('Warranty expiration date must be after the purchase date.');
      return false;
    }

    warrantyDateRef.current.setCustomValidity('');
    return true;
  }

  // Re-runs the custom date validation whenever either date field changes.
  useEffect(() => {
    validateDates();
  }, [purchaseDate, warrantyExpirationDate]);

  // Turns on validation styling once the user has interacted with a field.
  function handleBlur(event) {
    if (event.target.value) {
      setWasValidated(true);
    }
  }

  // Stops invalid submissions and lets the browser show the relevant field message.
  function prepareSubmit() {
    validateDates();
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
    warrantyDateRef,
    wasValidated,
    handleBlur,
    prepareSubmit
  };
}
