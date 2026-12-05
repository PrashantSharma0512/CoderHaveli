export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface TopicDiagram {
  title: string;
  type: 'flowchart' | 'architecture';
  direction?: 'horizontal' | 'vertical';
  caption?: string;
  nodes?: DiagramNode[];
  edges?: DiagramEdge[];
  layers?: {
    layerName: string;
    items: DiagramNode[];
  }[];
}

export interface TextSection {
  heading: string;
  paragraphs: string[];
  bulletPoints?: string[];
  codeBlock?: {
    language: string;
    title?: string;
    code: string;
  };
  callout?: {
    title: string;
    body: string;
  };
}

export interface TextCourseLesson {
  _id: string;
  title: string;
  duration: number;
  description: string;
  sections?: TextSection[];
  diagrams?: TopicDiagram[];
  quiz?: QuizQuestion[];
}

export interface TextBasedCourse {
  _id: string;
  title: string;
  description: string;
  courseFormat?: 'text' | 'video';
  isTextBased?: boolean;
  type?: 'course' | 'tutorial';
  price?: number;
  originalPrice?: number;
  rating?: number;
  duration?: string;
  category?: {
    _id: string;
    id?: string;
    name: string;
  };
  image?: {
    url: string;
    alt?: string;
  };
  instructor?: {
    name: string;
    bio?: string;
  };
  lessons: TextCourseLesson[];
}
