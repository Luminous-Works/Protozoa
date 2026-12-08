import { ShellTheme } from '../types/proteus';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  gridAccent: string;
  gridAccentText: string;
  waveformGradient: [string, string, string];
  textPrimary: string;
  textAccent: string;
  onPrimaryText: string;
  onSecondaryText: string;
  faceplateText: string;
  faceplateMutedText: string;
  isDarkFaceplate: boolean;
  bgLcd: string;
  bgLcdCard: string;
  borderLcd: string;
  shellClass: string;
  lcdClass: string;
  lcdGridClass: string;
  badgeBg: string;
  buttonPrimaryBg: string;
  buttonPrimaryText: string;
  knobIndicator: string;
}

export function getThemeConfig(theme: ShellTheme): ThemeColors {
  switch (theme) {
    case 'mpc-red':
      return {
        primary: '#F22920',
        secondary: '#FF9933',
        accent: '#FFE33F',
        gridAccent: '#EC0958',
        gridAccentText: '#FFFFFF',
        waveformGradient: ['#FFE33F', '#FF9933', '#EC0958'],
        textPrimary: '#FFFBC8',
        textAccent: '#FFE33F',
        onPrimaryText: '#FFFFFF',
        onSecondaryText: '#1A0606',
        faceplateText: '#FFF7ED',
        faceplateMutedText: '#FFE33F',
        isDarkFaceplate: true,
        bgLcd: 'radial-gradient(ellipse at 50% 45%, #34080e 0%, #1c0307 65%, #100103 100%)',
        bgLcdCard: '#1D0608',
        borderLcd: 'border-[#F22920]/45',
        shellClass: 'mpc-red-shell',
        lcdClass: 'mpc-red-lcd',
        lcdGridClass: 'mpc-red-lcd-grid',
        badgeBg: 'bg-[#24090C] text-[#FFE33F] border-[#F22920]/45',
        buttonPrimaryBg: 'bg-[#F22920] hover:bg-[#DF3D4D] text-white',
        buttonPrimaryText: 'text-[#FFE33F]',
        knobIndicator: '#FF9933',
      };
    case 'obsidian-amber':
      return {
        primary: '#ECB315',
        secondary: '#FAA62F',
        accent: '#FFE33F',
        gridAccent: '#DC3B6F',
        gridAccentText: '#FFFFFF',
        waveformGradient: ['#FFE33F', '#FAA62F', '#DC3B6F'],
        textPrimary: '#FFFBC8',
        textAccent: '#FAA62F',
        onPrimaryText: '#0A0702',
        onSecondaryText: '#0A0702',
        faceplateText: '#FFFBC8',
        faceplateMutedText: '#ECB315',
        isDarkFaceplate: true,
        bgLcd: 'radial-gradient(ellipse at 50% 45%, #2a1b05 0%, #160e02 65%, #0b0701 100%)',
        bgLcdCard: '#181005',
        borderLcd: 'border-[#ECB315]/45',
        shellClass: 'obsidian-amber-shell',
        lcdClass: 'obsidian-amber-lcd',
        lcdGridClass: 'obsidian-amber-lcd-grid',
        badgeBg: 'bg-[#201304] text-[#FFE33F] border-[#ECB315]/45',
        buttonPrimaryBg: 'bg-[#ECB315] hover:bg-[#FAA62F] text-[#0A0702]',
        buttonPrimaryText: 'text-[#FAA62F]',
        knobIndicator: '#FAA62F',
      };
    case 'cyan-laser':
      return {
        primary: '#0AD3FA',
        secondary: '#0DE7FA',
        accent: '#ECB315',
        gridAccent: '#ECB315',
        gridAccentText: '#0A0702',
        waveformGradient: ['#0DE7FA', '#079BA5', '#ECB315'],
        textPrimary: '#ECFEFF',
        textAccent: '#ECB315',
        onPrimaryText: '#031318',
        onSecondaryText: '#031318',
        faceplateText: '#ECFEFF',
        faceplateMutedText: '#ECB315',
        isDarkFaceplate: true,
        bgLcd: 'radial-gradient(ellipse at 50% 45%, #032328 0%, #011216 65%, #00080a 100%)',
        bgLcdCard: '#04151B',
        borderLcd: 'border-[#0AD3FA]/50',
        shellClass: 'cyan-laser-shell',
        lcdClass: 'cyan-laser-lcd',
        lcdGridClass: 'cyan-laser-lcd-grid',
        badgeBg: 'bg-[#022026] text-[#ECB315] border-[#0AD3FA]/50',
        buttonPrimaryBg: 'bg-[#0AD3FA] hover:bg-[#079BA5] text-[#02080A]',
        buttonPrimaryText: 'text-[#ECB315]',
        knobIndicator: '#ECB315',
      };
    case 'emerald-phosphor':
      return {
        primary: '#12F55D',
        secondary: '#31B68B',
        accent: '#AFE35B',
        gridAccent: '#0DE7FA',
        gridAccentText: '#02151A',
        waveformGradient: ['#AFE35B', '#12F55D', '#079BA5'],
        textPrimary: '#DCFCE7',
        textAccent: '#AFE35B',
        onPrimaryText: '#031409',
        onSecondaryText: '#031409',
        faceplateText: '#ECFDF5',
        faceplateMutedText: '#AFE35B',
        isDarkFaceplate: true,
        bgLcd: 'radial-gradient(ellipse at 50% 45%, #042410 0%, #021408 65%, #010a04 100%)',
        bgLcdCard: '#031709',
        borderLcd: 'border-[#12F55D]/45',
        shellClass: 'emerald-phosphor-shell',
        lcdClass: 'emerald-phosphor-lcd',
        lcdGridClass: 'emerald-phosphor-lcd-grid',
        badgeBg: 'bg-[#03200C] text-[#AFE35B] border-[#12F55D]/45',
        buttonPrimaryBg: 'bg-[#12F55D] hover:bg-[#31B68B] text-[#020A04]',
        buttonPrimaryText: 'text-[#AFE35B]',
        knobIndicator: '#1BA797',
      };
    case 'violet-quantum':
      return {
        primary: '#811FEE',
        secondary: '#F92EDC',
        accent: '#FF026A',
        gridAccent: '#FF009C',
        gridAccentText: '#FFFFFF',
        waveformGradient: ['#FF026A', '#F92EDC', '#001AF5'],
        textPrimary: '#F3E8FF',
        textAccent: '#F92EDC',
        onPrimaryText: '#FFFFFF',
        onSecondaryText: '#140421',
        faceplateText: '#FAF5FF',
        faceplateMutedText: '#F92EDC',
        isDarkFaceplate: true,
        bgLcd: 'radial-gradient(ellipse at 50% 45%, #220830 0%, #13041a 65%, #0a020d 100%)',
        bgLcdCard: '#15051C',
        borderLcd: 'border-[#F92EDC]/45',
        shellClass: 'violet-quantum-shell',
        lcdClass: 'violet-quantum-lcd',
        lcdGridClass: 'violet-quantum-lcd-grid',
        badgeBg: 'bg-[#1F072D] text-[#F92EDC] border-[#811FEE]/55',
        buttonPrimaryBg: 'bg-[#811FEE] hover:bg-[#AB18A2] text-white',
        buttonPrimaryText: 'text-[#F92EDC]',
        knobIndicator: '#F92EDC',
      };
    case 'proteus-yellow':
    default:
      return {
        primary: '#F5C518',
        secondary: '#12F55D',
        accent: '#0FFCEF',
        gridAccent: '#0FFCEF',
        gridAccentText: '#031A18',
        waveformGradient: ['#FBE240', '#8FF090', '#0FFCEF'],
        textPrimary: '#D6FFE2',
        textAccent: '#12F55D',
        onPrimaryText: '#111317',
        onSecondaryText: '#051C0D',
        faceplateText: '#111317',
        faceplateMutedText: '#171406',
        isDarkFaceplate: false,
        bgLcd: 'radial-gradient(ellipse at 50% 45%, #0a2e16 0%, #051c0d 65%, #031107 100%)',
        bgLcdCard: '#051C0D',
        borderLcd: 'border-[#12F55D]/40',
        shellClass: 'proteus-shell',
        lcdClass: 'proteus-lcd',
        lcdGridClass: 'proteus-lcd-grid',
        badgeBg: 'bg-[#051C0D] text-[#12F55D] border-[#12F55D]/40',
        buttonPrimaryBg: 'bg-[#F5C518] hover:bg-[#FBE240] text-[#111317]',
        buttonPrimaryText: 'text-[#12F55D]',
        knobIndicator: '#0FFCEF',
      };
  }
}
