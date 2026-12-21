import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import path from 'node:path';
import { casse, casseSeq } from './data/casse';

const activites = defineCollection({
  // L'identifiant est le NOM du fichier, sous-dossier compris ou non : la 3ème
  // 2027 vit dans activites/3eme-2027/ (les outils de 2026 ne lisent pas les
  // sous-dossiers, voir tools/gen-fiches-3e.cjs), et son slug doit rester un
  // seul segment d'URL.
  loader: glob({
    pattern: '**/*.md', base: './src/content/activites',
    generateId: ({ entry }) => path.basename(entry, '.md'),
  }),
  schema: z.object({
    code: z.string(),
    niveau: z.enum(['5eme', '4eme', '3eme']),
    niveauLabel: z.string(),
    semaine: z.string(),
    phase: z.string(),
    titre: z.string().transform(casse),
    question: z.string(),
    objectif: z.string(),
    competences: z.array(z.string()),
    prerequis: z.string(),
    materiel: z.string(),
    annee: z.string(),
    seq: z.string(),
    seqTitre: z.string().transform(casseSeq),
    fichePdf: z.string(),
    ficheDocx: z.string(),
    ebepPdf: z.string(),
    qr: z.string(),
    // Facultatifs. Les activités de 2026 trouvent ces informations dans la
    // fiche extraite (src/data/fiches/) et dans demarche.json ; celles de 3ème,
    // produites hors de ces chaînes, les portent dans leur frontmatter.
    theme: z.string().optional(),
    demarche: z.string().optional(),
    demarcheLabel: z.string().optional(),
    objectifEleve: z.string().optional(),
    situation: z.array(z.string()).optional(),
    etapes: z.array(z.string()).optional(),
  }),
});

export const collections = { activites };
