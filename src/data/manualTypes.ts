import React from 'react';
import { WorkspaceView } from '../types/proteus';

export type ManualChapterId =
  | 'ch0'
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch5'
  | 'ch6'
  | 'ch7'
  | 'ch8'
  | 'ch9';

export interface ManualMarginCallout {
  kind: 'tip' | 'warning' | 'rule';
  title: string;
  body: string;
}

export interface ManualLcdPreview {
  header: string;
  line1: string;
  line2: string;
}

export interface ManualPage {
  id: string;
  pageCode: string; // e.g. '0.1', '3.2'
  title: string;
  kicker: string;
  marginCallout?: ManualMarginCallout;
  lcdPreview?: ManualLcdPreview;
  render: (onNavigate: (view: WorkspaceView) => void) => React.ReactNode;
}

export interface ManualChapter {
  id: ManualChapterId;
  num: string;
  title: string;
  subtitle: string;
  pages: ManualPage[];
}
