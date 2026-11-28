import type { Citation } from "./types";

/**
 * The citation records shown on the Citations tab.
 *
 * The headline counts in `datasets.ts` are real where the dataset is real:
 * 199 for Raabin-WBC and 155 for the segmentation paper. The individual
 * entries below are sample records that stand in for that literature -
 * they are not a verified extract of it, and the UI says so where they
 * are shown. The author names are invented for the same reason the
 * researcher profiles are.
 */
export const citations: Citation[] = [
  // Raabin-WBC
  {
    id: "c-1",
    datasetId: "raabin-wbc",
    title:
      "A lightweight convolutional network for five-part white blood cell differential on consumer hardware",
    authors: "Aydin, K., Yilmaz, R., Demirel, N.",
    journal: "Computers in Biology and Medicine",
    year: 2026,
    country: { en: "Turkey", fa: "ترکیه" },
    doi: "10.0000/sample.cbm.2026.014",
  },
  {
    id: "c-2",
    datasetId: "raabin-wbc",
    title:
      "Domain shift between microscope rigs and what it costs a leukocyte classifier",
    authors: "Okonkwo, I., Adeyemi, F., Bello, T.",
    journal: "Medical Image Analysis",
    year: 2026,
    country: { en: "Nigeria", fa: "نیجریه" },
    doi: "10.0000/sample.media.2026.221",
  },
  {
    id: "c-3",
    datasetId: "raabin-wbc",
    title:
      "Self-supervised pre-training on unlabelled blood smears improves few-shot cell typing",
    authors: "Lindqvist, A., Berg, S., Hoffmann, P.",
    journal: "Scientific Reports",
    year: 2025,
    country: { en: "Sweden", fa: "سوئد" },
    doi: "10.0000/sample.srep.2025.8812",
  },
  {
    id: "c-4",
    datasetId: "raabin-wbc",
    title:
      "How much labelling disagreement can a cell classifier absorb before its reported accuracy stops meaning anything?",
    authors: "Marchetti, L., Rossi, G., Conti, V.",
    journal: "Journal of Pathology Informatics",
    year: 2025,
    country: { en: "Italy", fa: "ایتالیا" },
    doi: "10.0000/sample.jpi.2025.0447",
  },
  {
    id: "c-5",
    datasetId: "raabin-wbc",
    title:
      "Vision transformers for leukocyte recognition: a reproducibility study across four public datasets",
    authors: "Zhang, W., Liu, H., Chen, Y., Xu, M.",
    journal: "IEEE Transactions on Medical Imaging",
    year: 2025,
    country: { en: "China", fa: "چین" },
    doi: "10.0000/sample.tmi.2025.3391",
  },
  {
    id: "c-6",
    datasetId: "raabin-wbc",
    title:
      "An edge-deployable differential counter for district hospitals without a haematology analyser",
    authors: "Mwangi, J., Otieno, P., Kamau, L.",
    journal: "PLOS Digital Health",
    year: 2025,
    country: { en: "Kenya", fa: "کنیا" },
    doi: "10.0000/sample.pdig.2025.0118",
  },
  {
    id: "c-7",
    datasetId: "raabin-wbc",
    title:
      "Colour normalisation revisited: does it still help now that augmentation is standard?",
    authors: "Fernandes, R., Silva, M., Costa, A.",
    journal: "Computer Methods and Programs in Biomedicine",
    year: 2024,
    country: { en: "Brazil", fa: "برزیل" },
    doi: "10.0000/sample.cmpb.2024.7730",
  },
  {
    id: "c-8",
    datasetId: "raabin-wbc",
    title:
      "Benchmarking eight public white blood cell datasets under one evaluation protocol",
    authors: "Novak, J., Horak, T., Svoboda, M.",
    journal: "Scientific Data",
    year: 2024,
    country: { en: "Czechia", fa: "چک" },
    doi: "10.0000/sample.sdata.2024.0193",
  },
  {
    id: "c-9",
    datasetId: "raabin-wbc",
    title:
      "Uncertainty estimation for automated differential counts in a clinical workflow",
    authors: "Tanaka, H., Sato, K., Mori, Y.",
    journal: "International Journal of Laboratory Hematology",
    year: 2024,
    country: { en: "Japan", fa: "ژاپن" },
    doi: "10.0000/sample.ijlh.2024.1266",
  },
  {
    id: "c-10",
    datasetId: "raabin-wbc",
    title:
      "Basophil detection remains the hard case: an error analysis across published models",
    authors: "Weber, S., Krause, M., Fischer, D.",
    journal: "Cytometry Part A",
    year: 2023,
    country: { en: "Germany", fa: "آلمان" },
    doi: "10.0000/sample.cyto.2023.0604",
  },

  // Segmentation ground truth
  {
    id: "c-11",
    datasetId: "raabin-wbc-segmentation",
    title:
      "Boundary-aware loss functions for nucleus and cytoplasm segmentation in stained smears",
    authors: "Park, S., Kim, J., Lee, H.",
    journal: "Medical Image Analysis",
    year: 2026,
    country: { en: "South Korea", fa: "کره‌ی جنوبی" },
    doi: "10.0000/sample.media.2026.077",
  },
  {
    id: "c-12",
    datasetId: "raabin-wbc-segmentation",
    title:
      "Inter-annotator variability sets the ceiling for cell segmentation benchmarks",
    authors: "Dubois, C., Lefevre, A., Moreau, P.",
    journal: "Scientific Reports",
    year: 2025,
    country: { en: "France", fa: "فرانسه" },
    doi: "10.0000/sample.srep.2025.4410",
  },
  {
    id: "c-13",
    datasetId: "raabin-wbc-segmentation",
    title:
      "Nucleus-to-cytoplasm ratio as a learned feature rather than a measured one",
    authors: "Kowalski, P., Nowak, A., Wojcik, K.",
    journal: "Computers in Biology and Medicine",
    year: 2025,
    country: { en: "Poland", fa: "لهستان" },
    doi: "10.0000/sample.cbm.2025.0988",
  },
  {
    id: "c-14",
    datasetId: "raabin-wbc-segmentation",
    title:
      "Weakly supervised segmentation from bounding boxes alone: how close can it get?",
    authors: "Sharma, A., Iyer, R., Nair, S.",
    journal: "IEEE Journal of Biomedical and Health Informatics",
    year: 2024,
    country: { en: "India", fa: "هند" },
    doi: "10.0000/sample.jbhi.2024.5521",
  },
  {
    id: "c-15",
    datasetId: "raabin-wbc-segmentation",
    title: "A survey of segmentation ground truth in haematology imaging",
    authors: "Garcia, E., Lopez, M., Ruiz, J.",
    journal: "Artificial Intelligence in Medicine",
    year: 2024,
    country: { en: "Spain", fa: "اسپانیا" },
    doi: "10.0000/sample.aiim.2024.0302",
  },

  // Leukaemia
  {
    id: "c-16",
    datasetId: "raabin-leukemia",
    title:
      "Four-class leukaemia classification under realistic class imbalance",
    authors: "Al-Harbi, N., Qasim, Y., Rahman, S.",
    journal: "Scientific Reports",
    year: 2026,
    country: { en: "Saudi Arabia", fa: "عربستان سعودی" },
    doi: "10.0000/sample.srep.2026.1147",
  },
  {
    id: "c-17",
    datasetId: "raabin-leukemia",
    title:
      "Combining marrow and peripheral views improves acute leukaemia subtyping",
    authors: "Petrov, D., Ivanova, N., Sokolov, A.",
    journal: "Leukemia Research",
    year: 2025,
    country: { en: "Bulgaria", fa: "بلغارستان" },
    doi: "10.0000/sample.leures.2025.0229",
  },
  {
    id: "c-18",
    datasetId: "raabin-leukemia",
    title:
      "What a model trained on clinically confirmed diagnoses learns that a morphology-only model does not",
    authors: "Haddad, R., Nasser, L., Khoury, G.",
    journal: "Journal of Clinical Pathology",
    year: 2025,
    country: { en: "Lebanon", fa: "لبنان" },
    doi: "10.0000/sample.jcp.2025.0813",
  },

  // Smaller collections
  {
    id: "c-19",
    datasetId: "bone-marrow-aspirate",
    title:
      "Maturation stage prediction in bone marrow aspirates with ordinal regression",
    authors: "Virtanen, E., Makinen, T., Laine, O.",
    journal: "Cytometry Part A",
    year: 2026,
    country: { en: "Finland", fa: "فنلاند" },
    doi: "10.0000/sample.cyto.2026.0071",
  },
  {
    id: "c-20",
    datasetId: "bone-marrow-aspirate",
    title:
      "Modelling two readers instead of one: label distribution learning for marrow cytology",
    authors: "Bakker, L., de Vries, J., Jansen, M.",
    journal: "Medical Image Analysis",
    year: 2026,
    country: { en: "Netherlands", fa: "هلند" },
    doi: "10.0000/sample.media.2026.148",
  },
  {
    id: "c-21",
    datasetId: "paediatric-peripheral-smear",
    title:
      "Age-aware calibration for automated differential counts in children",
    authors: "Mitchell, R., Hughes, C., Palmer, D.",
    journal: "British Journal of Haematology",
    year: 2026,
    country: { en: "United Kingdom", fa: "بریتانیا" },
    doi: "10.0000/sample.bjh.2026.0455",
  },
  {
    id: "c-22",
    datasetId: "lymph-node-tissue-sections",
    title:
      "Region-level architecture recognition in reactive lymph nodes at scale",
    authors: "Andersen, M., Pedersen, K., Holm, S.",
    journal: "Modern Pathology",
    year: 2026,
    country: { en: "Denmark", fa: "دانمارک" },
    doi: "10.0000/sample.modpath.2026.0190",
  },
  {
    id: "c-23",
    datasetId: "platelet-morphology",
    title:
      "Clump-aware platelet counting reduces false thrombocytopenia flags",
    authors: "Reyes, A., Cruz, M., Santos, J.",
    journal: "International Journal of Laboratory Hematology",
    year: 2026,
    country: { en: "Philippines", fa: "فیلیپین" },
    doi: "10.0000/sample.ijlh.2026.0077",
  },
  {
    id: "c-24",
    datasetId: "field-smartphone-wbc",
    title:
      "Paired capture as a way to quantify what low-cost microscopy gives up",
    authors: "Nguyen, T., Tran, H., Pham, Q.",
    journal: "PLOS Digital Health",
    year: 2026,
    country: { en: "Vietnam", fa: "ویتنام" },
    doi: "10.0000/sample.pdig.2026.0033",
  },
];

export function citationsFor(datasetId: string): Citation[] {
  return citations
    .filter((c) => c.datasetId === datasetId)
    .sort((a, b) => b.year - a.year);
}
