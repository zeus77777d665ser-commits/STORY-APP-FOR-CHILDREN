
export interface Character {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  personality: string;
}

export enum AppState {
  WELCOME = 'WELCOME',
  CHARACTER_CREATION = 'CHARACTER_CREATION',
  STORY_INTRO = 'STORY_INTRO',
  STORY_PLAYING = 'STORY_PLAYING',
  CHARACTER_INTERACTION = 'CHARACTER_INTERACTION',
  FINISH = 'FINISH'
}

export interface StoryBeat {
  narration: string;
  activeCharacterId?: string;
  isChoice: boolean;
  choices?: string[];
  choiceVisualPrompts?: string[]; // Visual descriptions for each choice
  isInterruptionAllowed: boolean;
  emotion: 'happy' | 'scary' | 'neutral' | 'brave';
}
