(() => {
  const form = document.getElementById("cadastro-aluno");
  const feedback = document.getElementById("form-feedback");
  const confirmation = document.getElementById("confirmation");
  const editButton = document.getElementById("edit-form");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollTo = (element, block) => element.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block });
  if (!form || !feedback || !confirmation || !editButton) return;

  const maxFileSize = 5 * 1024 * 1024;
  const documents = [
    { input: document.getElementById("certificado"), label: "Certificado", output: "certificado-nome" },
    { input: document.getElementById("bilhete"), label: "Bilhete de Identidade", output: "bilhete-nome" }
  ];

  const isRealPdf = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith(".pdf") || file.size < 5) return false;
    const header = await file.slice(0, 5).arrayBuffer();
    return new TextDecoder().decode(header) === "%PDF-";
  };

  documents.forEach(({ input, output }) => {
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      document.getElementById(output).textContent = file ? file.name : "Nenhum ficheiro seleccionado";
      feedback.textContent = "";
      confirmation.hidden = true;
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    feedback.textContent = "";
    confirmation.hidden = true;

    if (!form.reportValidity()) return;

    const today = new Date();
    const todayLocal = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");
    const birthDate = document.getElementById("data_nascimento").value;
    if (birthDate > todayLocal) {
      feedback.textContent = "A data de nascimento não pode estar no futuro.";
      document.getElementById("data_nascimento").focus();
      return;
    }

    for (const documentField of documents) {
      const file = documentField.input.files && documentField.input.files[0];
      if (!file || file.size > maxFileSize || !(await isRealPdf(file))) {
        feedback.textContent = documentField.label + ": selecciona um PDF válido com tamanho máximo de 5 MB.";
        documentField.input.focus();
        return;
      }
    }

    confirmation.hidden = false;
    scrollTo(confirmation, "nearest");
  });

  form.addEventListener("reset", () => {
    feedback.textContent = "";
    confirmation.hidden = true;
    documents.forEach(({ output }) => {
      document.getElementById(output).textContent = "Nenhum ficheiro seleccionado";
    });
  });

  editButton.addEventListener("click", () => {
    confirmation.hidden = true;
    document.getElementById("nome").focus();
    scrollTo(form, "start");
  });
})();