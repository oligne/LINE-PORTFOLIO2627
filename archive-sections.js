/* Sections facultatives des fiches. Les chemins partent de la racine du site.
   La première section est créée automatiquement depuis le projet.
   Les sections 2 et 4 sont des visuels ; la section 3 accepte du texte et des images. */
window.ARCHIVE_SECTIONS = {
  square: {
    section2: { image: './docs/projets_opti/square_animation.gif' },
    section3: [
      { image: './docs/projets_opti/square_02.jpeg.webp' },
      { image: './docs/projets_opti/square_03.jpeg.webp' },
      { descriptionField: 'section3', wide: true }
    ]
  },
  basis: {
    section2: { image: './docs/projets_opti/basis_02.png.webp' },
    section3: [
      { image: './docs/projets_opti/basis_03.png.webp' },
      { descriptionField: 'section3' }
    ]
  },
  'mister-garden': { section2: { image: './docs/projets_opti/mistergarden_03.png.webp' } },
  toron: {
    section2: { video: './docs/projets_opti/toron_02.mp4.mp4' },
    section3: [
      { image: './docs/projets_opti/toron_03.png.webp' },
      { descriptionField: 'section3' }
    ]
  },
  figure: {
    section2: { video: './docs/projets_opti/figure_02.mp4.mp4' }
  },
  'chantier-participatif': {
    section2: { image: './docs/projets_opti/RICHELIEU_02.png.webp' },
    section3: [
      { image: './docs/projets_opti/RICHELIEU_03.png.webp' },
      { image: './docs/projets_opti/RICHELIEU_04.png.webp' }
    ],
    section4: { images: ['./docs/projets_opti/RICHELIEU_05.png.webp', './docs/projets_opti/RICHELIEU_06.png.webp'] }
  },
  'photoreportage-jmw-studio': {
    section2: { image: './docs/projets_opti/JMW_02.png.webp', description: false },
    section3: [
      { image: './docs/projets_opti/JMW_03.png.webp' },
      { image: './docs/projets_opti/JMW_04.png.webp' }
    ],
    section4: { images: ['./docs/projets_opti/JMW_05.png.webp', './docs/projets_opti/JMW_06.png.webp'] }
  },
  'petite-ceinture': {
    section2: { image: './docs/projets_opti/petiteceinture_02.png.webp' }
  },
  'papier-ciseaux': {
    section2: { image: './docs/projets_opti/pierrefeuciseaux_02.png.webp', scroll: true }
  },
  'sortir-du-cadre': {
    section2: { image: './docs/projets_opti/sortirducadre_04.png.webp' },
    section3: [
      { image: './docs/projets_opti/sortirducaadre_03.jpg.webp' },
      { descriptionField: 'section3' }
    ],
    section4: { image: './docs/projets_opti/sortirducadre_02.png.webp' },
    section5: [
      { image: './docs/projets_opti/sortirducadre_05.jpg.webp' },
      { descriptionField: 'section5' }
    ],
    section6: { image: './docs/projets_opti/sortirducaadre_01.jpg.webp' }
  },
  sauvegarde: {
    section3: [
      { video: './docs/projets_opti/sauvegarde_video_02.mp4' },
      { descriptionField: 'section3' }
    ]
  },
  empreinte: {
    section3Layout: 'stacked',
    section2: { video: './docs/projets_opti/empreinte_02_web.mp4.mp4' },
    section3: [
      { image: './docs/projets_opti/empreinte_03.png.webp' },
      { descriptionField: 'section3' }
    ],
    section4: { image: './docs/projets_opti/empreinte_02.png.webp' }
  },
  matheriautheque: {
    section2: { image: './docs/projets_opti/matheriautheque_02.png.webp' },
    section3: [
      { image: './docs/projets_opti/matheriautheque_03.png.webp' },
      { descriptionField: 'section3' }
    ],
    section4: { images: ['./docs/projets_opti/matheriautheque_05.png.webp', './docs/projets_opti/matheriautheque_06.png.webp'] }
  },
  pulsar: {
    section2: { embed: true },
    section3: [
      { image: './docs/projets_opti/pulsar_02.png.webp' },
      { descriptionField: 'section3' }
    ]
  },
  windows: {
    section2: { image: './docs/projets_opti/windows_02.png.webp' },
    section3: [
      { image: './docs/projets_opti/windows_03.png.webp' },
      { descriptionField: 'section3' }
    ],
    section4: { images: ['./docs/projets_opti/windows_04.png.webp', './docs/projets_opti/windows_05.png.webp'] }
  },
  ubiquity: {
    section2: { image: './docs/projets_opti/ubiquité_02.png.webp' },
    section3: [
      { image: './docs/projets_opti/ubiquité_03.png.webp' },
      { descriptionField: 'section3' }
    ],
    section4: { images: ['./docs/projets_opti/ubiquité_06.png.webp', './docs/projets_opti/ubiquité_07.png.webp'] }
  }
};
