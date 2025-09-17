const { jsPDF } = window.jspdf; // pega a lib direto do objeto global

const upload = document.getElementById('upload');
const convertBtn = document.getElementById('convertBtn');
const preview = document.getElementById('preview');
const status = document.getElementById('status');

let images = [];

upload.addEventListener('change', (e) => {
  images = Array.from(e.target.files);
  preview.innerHTML = '';

  images.forEach(file => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = document.createElement('img');
      img.src = event.target.result;
      preview.appendChild(img);
    };
    reader.readAsDataURL(file);
  });
});

convertBtn.addEventListener('click', async () => {
  if (images.length === 0) {
    alert("Selecione imagens primeiro!");
    return;
  }

  status.textContent = "Gerando PDF...";
  const pdf = new jsPDF();

  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const dataUrl = await readFileAsDataURL(file);

    await new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        // Calcula escala para caber a imagem na página mantendo proporção
        let widthRatio = pdfWidth / img.width;
        let heightRatio = pdfHeight / img.height;
        let ratio = Math.min(widthRatio, heightRatio);

        let imgWidth = img.width * ratio;
        let imgHeight = img.height * ratio;

        if (i !== 0) pdf.addPage();

        // Centraliza a imagem na página
        let x = (pdfWidth - imgWidth) / 2;
        let y = (pdfHeight - imgHeight) / 2;

        pdf.addImage(img, 'JPEG', x, y, imgWidth, imgHeight);
        resolve();
      };
      img.src = dataUrl;
    });
  }

  pdf.save("imagens.pdf");
  status.textContent = "PDF gerado!";
});

function readFileAsDataURL(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result);
    reader.readAsDataURL(file);
  });
}
