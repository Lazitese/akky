export type PublicOpinionStatus = 'አዲስ' | 'ምላሽ የተሰጠበት';

export interface PublicOpinionItem {
  id: string;
  trackingCode: string;
  submitterName: string;
  phone?: string;
  woredaId: string;
  woredaName: string;
  topic: string;
  message: string;
  submittedAt: string;
  status: PublicOpinionStatus;
  replyText?: string;
  repliedBy?: string;
  repliedAt?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface QuizEntry {
  id: string;
  participantName: string;
  woredaName: string;
  score: number;
  total: number;
  submittedAt: string;
}

export type CompetitionStatus = 'በመካሄድ ላይ' | 'በፕሮግራም የተያዘ' | 'ተጠናቋል';

export interface QuizCompetition {
  id: string;
  title: string;
  description: string;
  scheduledDate: string;
  status: CompetitionStatus;
  sampleQuestion: QuizQuestion;
  questions: QuizQuestion[];
  entries: QuizEntry[];
}
