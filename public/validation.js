document.addEventListener('DOMContentLoaded', () => {
  const forms = document.querySelectorAll('form');

  forms.forEach((form) => {
    const purchaseDate = form.querySelector('[name="purchaseDate"]');
    const warrantyDate = form.querySelector('[name="warrantyExpirationDate"]');

    const validateDates = () => {
      if (!purchaseDate || !warrantyDate) return;

      if (purchaseDate.value && warrantyDate.value && warrantyDate.value < purchaseDate.value) {
        warrantyDate.setCustomValidity('Warranty expiration date must be after the purchase date.');
      } else {
        warrantyDate.setCustomValidity('');
      }
    };

    form.addEventListener('input', validateDates);
    form.addEventListener('change', validateDates);

    form.querySelectorAll('input, select').forEach((field) => {
      field.addEventListener('blur', () => {
        if (field.value) {
          form.classList.add('was-validated');
        }
      });
    });

    form.addEventListener('submit', (event) => {
      validateDates();
      form.classList.add('was-validated');

      if (!form.checkValidity()) {
        event.preventDefault();
        const firstInvalidField = form.querySelector(':invalid');
        firstInvalidField?.focus();
      }
    });
  });
});
