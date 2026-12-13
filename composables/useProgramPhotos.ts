// A photo for a program (content/programs/) taken from its own impact story in content/research/, with the credit the
// story gives, until programs have an image field of their own. Used by the program cards on /learn-train and the
// program pages. A program not listed here shows no picture. Alt is empty where the title beside the picture says enough;
// the program page shows the story's alt text, caption and credit, as the story page does. Nuxt auto-imports it.
export const programPhotos: Record<string, { src: string, alt: string, caption: string, credit: string, position: string }> = {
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
}
