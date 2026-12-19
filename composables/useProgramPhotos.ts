// A picture for a program (content/programs/): a photo from its own impact story, with the credit the story gives, or another
// picture of the program, until programs have an image field of their own. Used by the program cards on /learn-train and the
// program pages. A program not listed here shows no picture. Alt is empty where the title beside the picture says enough;
// the program page shows the alt text, caption and credit, as a story page does. `banner: false` keeps a picture on the card
// only, for a program page that already shows it in its text (the Virtual University map). `fit: 'contain'` shows a document
// whole in the program page banner, where a photo is cropped to fill it; the card still crops. Nuxt auto-imports it.
export const programPhotos: Record<string, { src: string, alt: string, caption: string, credit: string, position: string, banner?: false, fit?: 'contain' }> = {
  'summer-institute': {
    src: '/story-images/2026-water-prediction-summer-institute.jpg',
    alt: 'About forty people wearing name badges stand together on a wooden museum floor, photographed from a balcony above, with round tables to one side and a large skeleton hanging overhead.',
    caption: 'Summer Institute participants on the opening day, June 8, 2026.',
    credit: 'Julia Masterman',
    position: '50% 50%',
  },
  'snow-field-school': {
    src: '/story-images/2026-snow-field-school.jpg',
    alt: 'Two people kneel at the edge of a snow pit in a sunny clearing, one holding up a clear sample tube, with young pines, a snow-covered cabin and forested hills behind them.',
    caption: 'Working in a snow pit at the 2026 Snow Measurement Field School, Snow Mountain Ranch, January 6, 2026.',
    credit: 'Julia Masterman',
    position: '50% 40%',
  },
  'virtual-university': {
    src: '/program-images/virtual-university-map.png',
    alt: 'Map of the universities that have taken part in the CUAHSI Virtual University, joined by blue lines from the universities that taught each module to those of its students.',
    caption: 'Every university that has taken part in the Virtual University, 2017 to 2026.',
    credit: 'CUAHSI',
    position: '50% 40%',
    banner: false,
  },
  'skills-certificate-pilot': {
    src: '/program-images/skills-certificate-sample.jpg',
    alt: 'A CUAHSI Skills Certificate for the course Reproducible Workflows with Open Water Data: NASA, NOAA, USGS River Data Access, held November 3 to December 3, 2026, made out to "Your Name", with the CUAHSI logo at the top and the CUAHSI seal between the printed names of Jordan S. Read and Lindsay R.C. Platt.',
    caption: 'A sample of the certificate from the Fall 2026 pilot. The participant\'s name, the certificate number and the signatures are left off.',
    credit: 'CUAHSI',
    position: '50% 36%',
    fit: 'contain',
  },
  'watersofthack': {
    src: '/story-images/2026-watersofthack-hess-paper.jpg',
    alt: 'Diagram of the WaterSoft Python package in three parts, one for each year of WaterSoftHack. 2024, data analytics: the HydroSuite web libraries HydroRTC, HydroLang and HydroCompute for communication, data and computing. 2025, machine learning: data acquisition and cleaning, data imputation, ARIMA models, neural networks, transformers and hyperparameter optimization. 2026, cloud and edge computing: a stack from physical servers through virtualization and orchestration to cloud services and client devices.',
    caption: 'The WaterSoft Python package: what each year of WaterSoftHack taught.',
    credit: 'Figure 4 from Panthi et al. (2026), HESS, CC BY 4.0',
    position: '50% 25%',
    fit: 'contain',
  },
}
