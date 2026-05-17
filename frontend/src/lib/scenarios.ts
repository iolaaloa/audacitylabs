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
    id: 'mercury',
    label: 'Mercury Exposure',
    labelTwi: 'Mercury ho Asiane',
    urgency: 'red',
    emoji: '⚠️',
    description: 'Child exposed to mercury from illegal mining',
    descriptionTwi: 'Onipa ba hyia mercury fi illegal mining mu',
    prompt: 'Me ba hyia mercury wɔ galamsey site hɔ. Ɔwɔ seizure na ɔntumi nhome yie.',
  },
  {
    id: 'waterborne',
    label: 'Waterborne Illness',
    labelTwi: 'Nsu Yare',
    urgency: 'amber',
    emoji: '💧',
    description: 'Child with vomiting and diarrhoea from contaminated water',
    descriptionTwi: 'Ba a ɔfura ne hohoro fi nsu fɛfɛ mu',
    prompt: 'Me ba ɔfura na ɔhohoro. Yɛde nsu a ɛwɔ galamsey nsu ano nom.',
  },
  {
    id: 'fever',
    label: 'Child Fever',
    labelTwi: 'Ba Hyew',
    urgency: 'green',
    emoji: '🌡️',
    description: 'Child with mild fever — home management advice needed',
    descriptionTwi: 'Ba a ɔwɔ hyew kakra — hia mmuae wɔ fie',
    prompt: 'Me ba wɔ hyew kakra. Ɔhwɛ yie na ɔdi adedie, nanso ɔwɔ hyew.',
  },
];
