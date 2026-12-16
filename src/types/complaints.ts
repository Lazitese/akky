export type TicketType = 'ቅሬታ' | 'ጥቆማ';
export type TicketStatus = 'አዲስ' | 'በሂደት ላይ' | 'ተፈቷል';

export interface ServiceTicket {
  id: string;
  trackingCode: string;
  type: TicketType;
  isAnonymous: boolean;
  submitterName: string;
  phone?: string;
  woredaId: string;
  woredaName: string;
  subject: string;
  details: string;
  submittedAt: string;
  status: TicketStatus;
  responseNote?: string;
  respondedBy?: string;
  respondedAt?: string;
}

export type AppointmentStatus = 'በመጠባበቅ ላይ' | 'ጸድቋል' | 'ቀን ተቀይሯል' | 'ተሰርዟል';

export interface AppointmentRequest {
  id: string;
  trackingCode: string;
  requesterName: string;
  phone: string;
  woredaId: string;
  woredaName: string;
  officeTarget: 'የክፍለ ከተማ ቅ/ጽ/ቤት ኃላፊ' | 'የወረዳ ቅ/ጽ/ቤት ኃላፊ';
  requestedDate: string;
  timeSlot: string;
  reason: string;
  submittedAt: string;
  status: AppointmentStatus;
  officeNote?: string;
  handledBy?: string;
}
