(() => {
  const form = document.querySelector("#enrollment-form");
  const feedback = document.querySelector("#form-feedback");
  const confirmation = document.querySelector("#confirmation");
  const summary = document.querySelector("#summary");
  const editButton = document.querySelector("#edit-form");
  if (!form || !feedback || !confirmation || !summary || !editButton) return;

  const maxFileSize = 5 * 1024 * 1024;
  const fileFields = [
    { input: form.elements.certificado, label: "Certificado", name: "certificado-name" },
    { input: form.elements.bilhete, label: "Bilhete de identidade", name: "bilhete-name" }
  ];

  const isPdf = (file) => file && (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
  const addSummary = (label, value) => {
    const item = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value || "—";
    item.append(term, description);
    summary.append(item);
  };

  fileFields.forEach(({ input, name }) => {
    input.addEventListener("change", () => {
      const output = document.getElementById(name);
      const file = input.files && input.files[0];
      output.textContent = file ? file.name : "Nenhum ficheiro seleccionado";
      feedback.textContent = "";
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    feedback.textContent = "";
    confirmation.hidden = true;

    if (!form.reportValidity()) return;

    for (const { input, label } of fileFields) {
      const file = input.files && input.files[0];
      if (!file || !isPdf(file)) {
        feedback.textContent = label + ": selecciona um ficheiro PDF válido.";
        input.focus();
        return;
      }
      if (file.size > maxFileSize) {
        feedback.textContent = label + ": o ficheiro não pode ultrapassar 5 MB.";
        input.focus();
        return;
      }
    }

    const birthDate = new Date(form.elements.data_nascimento.value + "T00:00:00");
    if (birthDate > new Date()) {
      feedback.textContent = "A data de nascimento não pode estar no futuro.";
      form.elements.data_nascimento.focus();
      return;
    }

    summary.replaceChildren();
    addSummary("Nome", form.elements.nome.value.trim());
    addSummary("E-mail", form.elements.email.value.trim());
    addSummary("Curso", form.elements.curso.value);
    addSummary("Período", form.elements.periodo.value);
    addSummary("Província / Município", form.elements.provincia.value.trim() + " / " + form.elements.municipio.value.trim());
    addSummary("Certificado", form.elements.certificado.files[0].name);
    addSummary("Bilhete de identidade", form.elements.bilhete.files[0].name);
    confirmation.hidden = false;
    confirmation.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  form.addEventListener("reset", () => {
    feedback.textContent = "";
    confirmation.hidden = true;
    summary.replaceChildren();
    fileFields.forEach(({ name }) => {
      document.getElementById(name).textContent = "Nenhum ficheiro seleccionado";
    });
  });

  editButton.addEventListener("click", () => {
    confirmation.hidden = true;
    form.elements.nome.focus();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
