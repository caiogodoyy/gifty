type P = { className?: string; style?: React.CSSProperties };
const base = {
  width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true,
};

const icon = (children: React.ReactNode) => {
  const Icon = ({ className, style }: P) => <svg {...base} className={className} style={style}>{children}</svg>;
  return Icon;
};

export const SearchIcon = icon(<><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.500 4.500" /></>);
export const UsersIcon = icon(<><circle cx="9" cy="8" r="3.2" /><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><path d="M16 5.2a3 3 0 0 1 0 5.6M18 14c1.8.7 3 2.3 3 5" /></>);
export const GiftIcon = icon(<><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" /></>);
export const UserIcon = icon(<><circle cx="12" cy="8" r="3.6" /><path d="M5 20c0-3.7 3.1-6 7-6s7 2.3 7 6" /></>);
export const ChevronRight = icon(<path d="m9 5 7 7-7 7" />);
export const ChevronDown = icon(<path d="m5 9 7 7 7-7" />);
export const ArrowLeft = icon(<path d="M19 12H5M11 6l-6 6 6 6" />);
export const CloseIcon = icon(<path d="M6 6l12 12M18 6 6 18" />);
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />);
export const ExternalIcon = icon(<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />);
export const RulerIcon = icon(<><rect x="3" y="8" width="18" height="8" rx="1.5" /><path d="M7 8v3M11 8v4M15 8v3M19 8v4" /></>);
export const HelpIcon = icon(<><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" /></>);
export const CopyIcon = icon(<><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></>);
export const RefreshIcon = icon(<path d="M19.5 9A8 8 0 1 0 20 12M20 4v5h-5" />);
export const CheckIcon = icon(<path d="m5 12.5 4.5 4.5L19 7.5" />);
export const CheckCircleIcon = icon(<><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.7 2.7L16 10" /></>);
export const CircleIcon = icon(<circle cx="12" cy="12" r="9" />);
export const PencilIcon = icon(<path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />);
export const LockIcon = icon(<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>);
export const WarningIcon = icon(<path d="M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01" />);
export const ErrorIcon = icon(<><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5h.01" /></>);
export const EyeIcon = icon(<><path d="M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>);
export const EyeOffIcon = icon(<><path d="M9.5 5.8A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.3M6.3 7.3A17 17 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 4-.9M10 10a3 3 0 0 0 4 4M3.500 3.500l17 17" /></>);
export const MailReadIcon = icon(<path d="m3 9 9-6 9 6v11H3V9Zm0 0 9 6 9-6" />);
export const LinkOffIcon = icon(<path d="M9 17H7A5 5 0 0 1 7 7M15 7h2a5 5 0 0 1 3.500 8.500M8 12h4M3 3l18 18" />);
export const ShareIcon = icon(<path d="M14 5l7 7-7 7v-4c-5.500 0-8.500 1.500-11 4 .500-6 4-9.500 11-10V5Z" />);
export const CakeIcon = icon(<path d="M4 20h16M5 20v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M5 15.500c2.300 1.700 4.700 1.700 7 0 2.300 1.700 4.700 1.700 7 0M12 11V8M12 4.500v.500" />);
export const PartyIcon = icon(<path d="M3.500 20.500 8 9l7 7-11.500 4.500ZM13 8c0-2 1-3.500 3-4M15.500 11.500c1.500-1.500 3.500-2 5.500-1M17.500 6.500h.01M20.500 15h.01M10 4h.01" />);
export const PaletteIcon = icon(<><path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 21 9.8C21 6 17 3 12 3Z" /><circle cx="7.5" cy="11.5" r="1.2" /><circle cx="10" cy="7.5" r="1.2" /><circle cx="15" cy="7.5" r="1.2" /></>);
export const UserPlusIcon = icon(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M19 8v6M16 11h6" /></>);
export const LoginIcon = icon(<path d="M10 17l5-5-5-5M15 12H3M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4" />);
