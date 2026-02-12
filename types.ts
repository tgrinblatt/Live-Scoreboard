
export interface PlayerData {
  ranking: string;
  name: string;
  rounds: string[];
  total: string;
}

export type RowShape = 'rectangle' | 'rounded' | 'pill' | 'angled' | 'notched';
export type SyncStyle = 'broadcast' | 'compact' | 'text-only' | 'micro';

export interface AppSettings {
  sheetId: string;
  title: string;
  // Background Design
  backgroundMode: 'color' | 'gradient' | 'image';
  backgroundColor: string;
  backgroundGradientStart: string;
  backgroundGradientEnd: string;
  backgroundUrl: string | null;
  // Branding
  showLeftLogo: boolean;
  leftLogoUrl: string | null;
  leftImagePadding: number;
  showRightLogo: boolean;
  rightLogoUrl: string | null;
  rightImagePadding: number;
  showFooterText: boolean;
  footerText: string;
  showSyncStatus: boolean;
  syncStatusStyle: SyncStyle;
  // Syncing
  refreshInterval: number;
  // UI Colors (Page Level)
  titleColor: string;
  titleSize: number;
  showTitleBar: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string; // Legacy/Fallback
  fontFamily: string;
  fontBold: boolean;
  fontItalic: boolean;
  // Table Header Colors
  headerRankColor: string;
  headerNameColor: string;
  headerRoundColor: string;
  headerTotalColor: string;
  headerFontSize: number;
  // Row Design
  rowMode: 'color' | 'gradient';
  rowColor: string;
  rowGradientStart: string;
  rowGradientEnd: string;
  rowOpacity: number;
  rowShape: RowShape;
  rowGap: number;
  // Row Content Colors & Sizes
  rowRankColor: string;
  rowRankFontSize: number;
  rowNameColor: string;
  rowNameFontSize: number;
  rowRoundColor: string;
  rowRoundFontSize: number;
  rowTotalColor: string;
  rowTotalFontSize: number;
  // Layout
  numRounds: number;
  numTeams: number;
  scoreboardVerticalHeight: number;
}
