
// Configuration PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

// Récupération des paramètres dans l'URL
const params = new URLSearchParams(window.location.search);

const pdfPath = params.get("f");
const pdfTitle = params.get("t") || "Document PDF";

// Éléments HTML
const canvas = document.getElementById("pdf-canvas");
const ctx = canvas.getContext("2d");

const pageNumElement = document.getElementById("page-num");
const pageCountElement = document.getElementById("page-count");
const zoomValueElement = document.getElementById("zoom-value");

const loadingElement = document.getElementById("pdf-loading");
const errorElement = document.getElementById("pdf-error");

const prevButton = document.getElementById("prev-page");
const nextButton = document.getElementById("next-page");
const zoomInButton = document.getElementById("zoom-in");
const zoomOutButton = document.getElementById("zoom-out");

// Variables du lecteur
let pdfDoc = null;
let pageNum = 1;
let scale = 1;
let rendering = false;
let pendingPage = null;

// Titre et lien de téléchargement
document.getElementById("pdf-title").textContent = pdfTitle;
document.title = pdfTitle + " - Mon Portfolio";

const downloadButton = document.getElementById("download-pdf");

if (pdfPath) {
  downloadButton.href = pdfPath;
} else {
  downloadButton.style.display = "none";
  loadingElement.style.display = "none";
  errorElement.textContent = "Aucun document PDF n'a été indiqué.";
}

// Chargement du PDF
if (pdfPath) {
  pdfjsLib.getDocument(pdfPath).promise
    .then(function (pdf) {
      pdfDoc = pdf;

      pageCountElement.textContent = pdf.numPages;
      loadingElement.style.display = "none";
      canvas.style.display = "block";

      afficherPage(pageNum);
    })
    .catch(function (error) {
      console.error("Erreur de chargement du PDF :", error);

      loadingElement.style.display = "none";
      errorElement.textContent =
        "Impossible de charger ce document PDF. Vérifiez que le fichier existe.";
    });
}

// Affichage d'une page
function afficherPage(num) {
  pageNum= num;
  rendering = true;

  pdfDoc.getPage(num).then(function (page) {
    const viewport = page.getViewport({ scale: scale });

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const renderContext = {
      canvasContext: ctx,
      viewport: viewport
    };

    const renderTask = page.render(renderContext);

    renderTask.promise.then(function () {
      rendering = false;

      pageNumElement.textContent = num;

      prevButton.disabled = num <= 1;
      nextButton.disabled = num >= pdfDoc.numPages;

      if (pendingPage !== null) {
        const nextPage = pendingPage;
        pendingPage = null;
        afficherPage(nextPage);
      }
    });
  });
}

// Gestion des pages
function changerPage(num) {
  if (!pdfDoc || num < 1 || num > pdfDoc.numPages) {
    return;
  }

  if (rendering) {
    pendingPage = num;
  } else {
    afficherPage(num);
  }
}

prevButton.addEventListener("click", function () {
  changerPage(pageNum - 1);
});

nextButton.addEventListener("click", function () {
  changerPage(pageNum + 1);
});

// Zoom
zoomInButton.addEventListener("click", function () {
  if (scale < 2.5) {
    scale += 0.1;
    mettreAJourZoom();
  }
});

zoomOutButton.addEventListener("click", function () {
  if (scale > 0.5) {
    scale -= 0.1;
    mettreAJourZoom();
  }
});

function mettreAJourZoom() {
  zoomValueElement.textContent = Math.round(scale * 100) + "%";

  if (pdfDoc) {
    changerPage(pageNum);
  }
}
