import { Urgency } from './api';

export interface Scenario {
  id: string;
  label: string;
  labelTwi: string;
  urgency: Urgency;
  prompt: string;
  description: string;
  descriptionTwi: string;
  emoji: string;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'fever',
    label: 'My child has a fever and won\'t stop crying',
    labelTwi: '',
    urgency: 'green',
    emoji: '',
    description: 'Child with high fever and distress',
    descriptionTwi: '',
    prompt: 'Me ba wɔ hyew na ɔsu daa daa. Meyɛ abotre nanso m\'ani n\'ani so.',
  },
  {
    id: 'waterborne',
    label: 'I have been vomiting and have watery stool',
    labelTwi: '',
    urgency: 'amber',
    emoji: '',
    description: 'Vomiting and diarrhoea symptoms',
    descriptionTwi: '',
    prompt: 'Mefura na me tirim tu daa. Me yam yɛ me ya na me ho yɛ me ya.',
  },
  {
    id: 'seizure',
    label: 'My child is shaking and their eyes are rolling',
    labelTwi: '',
    urgency: 'red',
    emoji: '',
    description: 'Seizure symptoms in a child',
    descriptionTwi: '',
    prompt: 'Me ba ho wosowoso na n\'aniwa bɔ n\'aniwa hɔ. M\'esuro paa.',
  },
];
