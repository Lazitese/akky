'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Sidebar, ActiveModuleType } from './components/Sidebar';
import { buildRoutePath, parsePathname, ResolvedRoute } from './lib/routes';
import { Header } from './components/Header';
import { UploadModal } from './components/UploadModal';
import { QRCodeModal } from './components/QRCodeModal';
import { QRVerifierModal } from './components/QRVerifierModal';
import { FeedbackModal } from './components/FeedbackModal';
import { RoleSwitcherModal } from './components/RoleSwitcherModal';
import { PortalsHub } from './components/PortalsHub';

// Dedicated Dashboards for DMS
import { SubcitySuperAdminDashboard } from './components/dashboards/SubcitySuperAdminDashboard';
import { SubcitySectorDashboard } from './components/dashboards/SubcitySectorDashboard';
import { WoredaSuperAdminDashboard } from './components/dashboards/WoredaSuperAdminDashboard';
import { WoredaSectorDashboard } from './components/dashboards/WoredaSectorDashboard';

// Political Trends and Situation Analysis (PTAMIS)
import { SubcitySuperAdminTrends } from './components/trends/SubcitySuperAdminTrends';
import { TrendRegisterModal } from './components/trends/TrendRegisterModal';
import { TrendDetailModal } from './components/trends/TrendDetailModal';
import { TrendExecutiveReportModal } from './components/trends/TrendExecutiveReportModal';
import { TrendItem } from './types/trends';
import { INITIAL_TRENDS } from './data/mockTrends';

// Module 2.4: Idea Bank (የፅሁፍ ባንክ)
import { IdeaBankDashboard } from './components/ideabank/IdeaBankDashboard';
import { IdeaReaderModal } from './components/ideabank/IdeaReaderModal';
import { IdeaShareModal } from './components/ideabank/IdeaShareModal';
import { IdeaItem, IdeaComment } from './types/ideabank';
import { INITIAL_IDEAS } from './data/mockIdeaBank';

// Module 2.5: E-Library (ዲጂታል ቤተ-መፅሀፍት)
import { ELibraryDashboard } from './components/elibrary/ELibraryDashboard';
import { ELibraryReaderModal } from './components/elibrary/ELibraryReaderModal';
import { ELibraryMediaModal } from './components/elibrary/ELibraryMediaModal';
import { ELibraryUploadModal } from './components/elibrary/ELibraryUploadModal';
import { LibraryItem } from './types/elibrary';
import { INITIAL_LIBRARY_ITEMS } from './data/mockELibrary';

// Module 3: Meeting & Conference Management (የስብሰባ አስተዳደር)
import { MeetingsDashboard } from './components/meetings/MeetingsDashboard';
import { LeaderPortal } from './components/meetings/LeaderPortal';
import { VenueRegistrationModal } from './components/meetings/VenueRegistrationModal';
import { MeetingSubmitModal } from './components/meetings/MeetingSubmitModal';
import { MeetingDetailModal } from './components/meetings/MeetingDetailModal';
import { AgendaBroadcastModal } from './components/meetings/AgendaBroadcastModal';
import {
  LeaderUnitProfile,
  MeetingAgenda,
  MeetingMember,
  MeetingRecord,
  MeetingStatus,
  MeetingType,
  RegisteredVenue,
} from './types/meetings';
import {
  INITIAL_AGENDAS,
  INITIAL_LEADER_UNITS,
  INITIAL_MEETINGS,
  INITIAL_VENUES,
} from './data/mockMeetings';

// Module 3: Cadre & Membership Database + Task Assignment (HRMS)
import { HrmsDashboard } from './components/hrms/HrmsDashboard';
import { PublicSupporterForm } from './components/hrms/PublicSupporterForm';
import { MemberRegisterModal } from './components/hrms/MemberRegisterModal';
import { CadreNominationModal } from './components/hrms/CadreNominationModal';
import { TaskAssignModal } from './components/hrms/TaskAssignModal';
import { TaskDetailModal } from './components/hrms/TaskDetailModal';
import {
  MemberProfile,
  MemberTier,
  SupporterApplication,
  TaskAssignment,
} from './types/hrms';
import {
  INITIAL_HRMS_MEMBERS,
  INITIAL_SUPPORTER_APPS,
  INITIAL_TASKS,
} from './data/mockHrms';

// Module 2(ረ) & 2(ሰ): Separate Public Opinion & Text Q&A Competition Pages
import { PublicOpinionDashboard } from './components/publicqa/PublicOpinionDashboard';
import { PublicOpinionFormPage } from './components/publicqa/PublicOpinionFormPage';
import { QaCompetitionDashboard } from './components/publicqa/QaCompetitionDashboard';
import { PublicQuizRunnerPage } from './components/publicqa/PublicQuizRunnerPage';
import { PublicOpinionItem, QuizCompetition } from './types/publicQa';
import { INITIAL_PUBLIC_OPINIONS, INITIAL_COMPETITIONS } from './data/mockPublicQa';

// Module 8: Complaints, Anonymous Tips & Appointment Booking
import { ServiceComplaintsDashboard } from './components/complaints/ServiceComplaintsDashboard';
import { AppointmentsDashboard } from './components/complaints/AppointmentsDashboard';
import { PublicServiceMode, PublicServicePortal } from './components/complaints/PublicServicePortal';
import {
  AppointmentRequest,
  AppointmentStatus,
  ServiceTicket,
  TicketStatus,
} from './types/complaints';
import { INITIAL_APPOINTMENTS, INITIAL_SERVICE_TICKETS } from './data/mockComplaints';

// Module 7: Surveys Platform (Sletena-structured)
import { SurveysDashboard } from './components/surveys/SurveysDashboard';
import { PublicSurveyFormPage } from './components/surveys/PublicSurveyFormPage';
import { SurveyForm, SurveySubmission } from './types/surveys';
import { INITIAL_SURVEYS, INITIAL_SURVEY_SUBMISSIONS } from './data/mockSurveys';

import { DocumentItem, FeedbackEntry, LevelType, Sector, Woreda } from './types/dms';
import { User, PRESET_USERS } from './types/auth';
import { INITIAL_DOCUMENTS, SECTORS as INITIAL_SECTORS, WOREDAS as INITIAL_WOREDAS } from './data/mockData';

export const App: React.FC = () => {
  // Authentication State (defaults to Super Admin behind All Portals entry screen)
  const [currentUser, setCurrentUser] = useState<User>(PRESET_USERS[0]);
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState<boolean>(false);

  // Active Module State
  const [activeModule, setActiveModule] = useState<ActiveModuleType>('dms');

  // Master Data State (CRUD-able)
  const [sectors, setSectors] = useState<Sector[]>(INITIAL_SECTORS);
  const [woredas, setWoredas] = useState<Woreda[]>(INITIAL_WOREDAS);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [trends, setTrends] = useState<TrendItem[]>(INITIAL_TRENDS);
  const [ideas, setIdeas] = useState<IdeaItem[]>(INITIAL_IDEAS);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>(INITIAL_LIBRARY_ITEMS);
  const [meetings, setMeetings] = useState<MeetingRecord[]>(INITIAL_MEETINGS);
  const [venues, setVenues] = useState<RegisteredVenue[]>(INITIAL_VENUES);
  const [agendas, setAgendas] = useState<MeetingAgenda[]>(INITIAL_AGENDAS);
  const [leaderUnits, setLeaderUnits] = useState<LeaderUnitProfile[]>(INITIAL_LEADER_UNITS);
  const [hrmsMembers, setHrmsMembers] = useState<MemberProfile[]>(INITIAL_HRMS_MEMBERS);
  const [supporterApps, setSupporterApps] = useState<SupporterApplication[]>(INITIAL_SUPPORTER_APPS);
  const [tasks, setTasks] = useState<TaskAssignment[]>(INITIAL_TASKS);
  const [publicOpinions, setPublicOpinions] = useState<PublicOpinionItem[]>(INITIAL_PUBLIC_OPINIONS);
  const [competitions, setCompetitions] = useState<QuizCompetition[]>(INITIAL_COMPETITIONS);
  const [serviceTickets, setServiceTickets] = useState<ServiceTicket[]>(INITIAL_SERVICE_TICKETS);
  const [appointments, setAppointments] = useState<AppointmentRequest[]>(INITIAL_APPOINTMENTS);
  const [surveys, setSurveys] = useState<SurveyForm[]>(INITIAL_SURVEYS);
  const [surveySubmissions, setSurveySubmissions] = useState<SurveySubmission[]>(
    INITIAL_SURVEY_SUBMISSIONS
  );

  // Standalone Portals Hub & Public Pages State
  const [isPortalsHubOpen, setIsPortalsHubOpen] = useState<boolean>(true);
  const [isPublicOpinionPortalOpen, setIsPublicOpinionPortalOpen] = useState<boolean>(false);
  const [activePublicQuizId, setActivePublicQuizId] = useState<string | null>(null);
  const [servicePortalMode, setServicePortalMode] = useState<PublicServiceMode | null>(null);
  const [activePublicSurveyId, setActivePublicSurveyId] = useState<string | null>(null);
  const [isLeaderPortalOpen, setIsLeaderPortalOpen] = useState<boolean>(false);
  const [leaderPortalUnitId, setLeaderPortalUnitId] = useState<string>('unit-fam-04-01');

  // UI Navigation State
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // DMS Modals
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [uploadPrefill, setUploadPrefill] = useState<{
    level?: LevelType;
    woredaId?: string;
    sector?: string;
  }>({});
  const [isVerifierOpen, setIsVerifierOpen] = useState<boolean>(false);
  const [qrModalData, setQrModalData] = useState<{
    isOpen: boolean;
    title: string;
    code: string;
    type: 'ሰነድ' | 'ፋይል ቦክስ / አቃፊ';
    metadata: any;
  }>({
    isOpen: false,
    title: '',
    code: '',
    type: 'ሰነድ',
    metadata: {},
  });
  const [feedbackDoc, setFeedbackDoc] = useState<DocumentItem | null>(null);

  // Trends Modals
  const [isTrendRegisterOpen, setIsTrendRegisterOpen] = useState<boolean>(false);
  const [trendRegisterPrefill, setTrendRegisterPrefill] = useState<{
    level?: 'ክፍለ ከተማ' | 'ወረዳ';
    woredaId?: string;
    sector?: string;
  }>({});
  const [selectedTrend, setSelectedTrend] = useState<TrendItem | null>(null);
  const [isExecutiveReportOpen, setIsExecutiveReportOpen] = useState<boolean>(false);

  // Idea Bank Modals
  const [isIdeaShareOpen, setIsIdeaShareOpen] = useState<boolean>(false);
  const [selectedIdeaForReader, setSelectedIdeaForReader] = useState<IdeaItem | null>(null);

  // E-Library Modals
  const [isLibraryUploadOpen, setIsLibraryUploadOpen] = useState<boolean>(false);
  const [selectedLibraryItemForReader, setSelectedLibraryItemForReader] = useState<LibraryItem | null>(null);
  const [selectedLibraryItemForMedia, setSelectedLibraryItemForMedia] = useState<LibraryItem | null>(null);

  // Meeting Management Modals
  const [isVenueModalOpen, setIsVenueModalOpen] = useState<boolean>(false);
  const [submitMeetingType, setSubmitMeetingType] = useState<MeetingType | null>(null);
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingRecord | null>(null);
  const [agendaBroadcastType, setAgendaBroadcastType] = useState<MeetingType | null>(null);

  // HRMS Modals
  const [isRegisterMemberOpen, setIsRegisterMemberOpen] = useState<boolean>(false);
  const [isPublicSupporterFormOpen, setIsPublicSupporterFormOpen] = useState<boolean>(false);
  const [nominateMember, setNominateMember] = useState<MemberProfile | null>(null);
  const [isAssignTaskOpen, setIsAssignTaskOpen] = useState<boolean>(false);
  const [selectedTask, setSelectedTask] = useState<TaskAssignment | null>(null);

  // Bidirectional Clean URL Sync (/subcity/dashboard, /woreda/dashboard, /public/quiz, etc.)
  const hasHydratedRouteRef = useRef(false);
  const skipNextPushRef = useRef(false);

  const applyResolvedRoute = (route: ResolvedRoute) => {
    setIsPortalsHubOpen(false);
    setIsLeaderPortalOpen(false);
    setIsPublicSupporterFormOpen(false);
    setIsPublicOpinionPortalOpen(false);
    setActivePublicQuizId(null);
    setServicePortalMode(null);
    setActivePublicSurveyId(null);

    switch (route.view) {
      case 'HUB':
        setIsPortalsHubOpen(true);
        break;
      case 'ADMIN':
        setCurrentUser(route.user);
        setActiveModule(route.module);
        break;
      case 'LEADER':
        setLeaderPortalUnitId(route.unitId);
        setIsLeaderPortalOpen(true);
        break;
      case 'PUBLIC_SUPPORTER':
        setIsPublicSupporterFormOpen(true);
        break;
      case 'PUBLIC_OPINION':
        setIsPublicOpinionPortalOpen(true);
        break;
      case 'PUBLIC_QUIZ':
        setActivePublicQuizId(route.quizId || INITIAL_COMPETITIONS[0]?.id || 'cmp-1');
        break;
      case 'PUBLIC_SERVICE':
        setServicePortalMode(route.mode);
        break;
      case 'PUBLIC_SURVEY':
        setActivePublicSurveyId(route.surveyId || INITIAL_SURVEYS[0]?.id || 'srv-1');
        break;
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    skipNextPushRef.current = true;
    applyResolvedRoute(parsePathname(window.location.pathname));
    hasHydratedRouteRef.current = true;

    const handlePopState = () => {
      skipNextPushRef.current = true;
      applyResolvedRoute(parsePathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!hasHydratedRouteRef.current || typeof window === 'undefined') return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    let currentRoute: ResolvedRoute;
    if (isPortalsHubOpen) {
      currentRoute = { view: 'HUB' };
    } else if (isLeaderPortalOpen) {
      currentRoute = { view: 'LEADER', unitId: leaderPortalUnitId };
    } else if (isPublicSupporterFormOpen) {
      currentRoute = { view: 'PUBLIC_SUPPORTER' };
    } else if (isPublicOpinionPortalOpen) {
      currentRoute = { view: 'PUBLIC_OPINION' };
    } else if (activePublicQuizId) {
      currentRoute = { view: 'PUBLIC_QUIZ', quizId: activePublicQuizId };
    } else if (servicePortalMode) {
      currentRoute = { view: 'PUBLIC_SERVICE', mode: servicePortalMode };
    } else if (activePublicSurveyId) {
      currentRoute = { view: 'PUBLIC_SURVEY', surveyId: activePublicSurveyId };
    } else {
      currentRoute = { view: 'ADMIN', user: currentUser, module: activeModule };
    }

    const targetPath = buildRoutePath(currentRoute);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }, [
    isPortalsHubOpen,
    isLeaderPortalOpen,
    leaderPortalUnitId,
    isPublicSupporterFormOpen,
    isPublicOpinionPortalOpen,
    activePublicQuizId,
    servicePortalMode,
    activePublicSurveyId,
    currentUser,
    activeModule,
  ]);

  // Derive role scopes and filter documents accordingly
  const isSuperAdmin = currentUser.role === 'SUBCITY_SUPER_ADMIN';
  const isSubcitySector = currentUser.role === 'SUBCITY_SECTOR_ADMIN';
  const isWoredaSuper = currentUser.role === 'WOREDA_SUPER_ADMIN';
  const isWoredaSector = currentUser.role === 'WOREDA_SECTOR_ADMIN';

  // Role-filtered documents for the table views
  const roleFilteredDocs = documents.filter((doc) => {
    if (isSuperAdmin) return true;
    if (isSubcitySector) {
      return doc.sector === currentUser.sectorName;
    }
    if (isWoredaSuper) {
      return doc.woredaId === currentUser.woredaId;
    }
    if (isWoredaSector) {
      return (
        doc.woredaId === currentUser.woredaId &&
        doc.sector === currentUser.sectorName
      );
    }
    return true;
  });

  // Revisions count based on current user scope
  const scopedRevisions = roleFilteredDocs.filter((d) => d.status === 'ማሻሻያ የተጠየቀበት');
  const revisionCount = scopedRevisions.length;
  const roleScopeText = isSuperAdmin || isSubcitySector ? 'ክፍለ ከተማ' : 'ወረዳ';

  // Handlers for DMS
  const handleOpenQR = (
    title: string,
    code: string,
    type: 'ሰነድ' | 'ፋይል ቦክስ / አቃፊ',
    metadata: any
  ) => {
    setQrModalData({
      isOpen: true,
      title,
      code,
      type,
      metadata,
    });
  };

  const handleAddDocument = (newDoc: DocumentItem) => {
    setDocuments((prev) => [newDoc, ...prev]);
    handleOpenQR(`ሰነድ - ${newDoc.title}`, newDoc.code, 'ሰነድ', {
      sector: newDoc.sector,
      woreda: newDoc.woredaName,
      category: newDoc.category,
      date: newDoc.uploadDate,
    });
  };

  const handleAddFeedback = (
    docId: string,
    feedback: FeedbackEntry,
    newStatus?: DocumentItem['status']
  ) => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id === docId) {
          return {
            ...doc,
            status: newStatus || doc.status,
            feedbacks: [...doc.feedbacks, feedback],
          };
        }
        return doc;
      })
    );
    setFeedbackDoc(null);
  };

  const handleReuploadRevised = (_doc: DocumentItem) => {
    setIsUploadOpen(true);
  };

  // Handlers for Trends
  const handleAddTrend = (newTrend: TrendItem) => {
    setTrends((prev) => [newTrend, ...prev]);
  };

  const handleUpdateTrendFeedback = (
    trendId: string,
    feedback: string,
    newStatus: TrendItem['status']
  ) => {
    setTrends((prev) =>
      prev.map((t) => {
        if (t.id === trendId) {
          return {
            ...t,
            feedback,
            status: newStatus,
          };
        }
        return t;
      })
    );
  };

  // Idea Bank Handlers
  const handleAddIdea = (newIdea: IdeaItem) => {
    setIdeas((prev) => [newIdea, ...prev]);
  };

  const handleAddIdeaComment = (ideaId: string, comment: IdeaComment) => {
    setIdeas((prev) =>
      prev.map((item) =>
        item.id === ideaId
          ? { ...item, comments: [comment, ...item.comments] }
          : item
      )
    );
    setSelectedIdeaForReader((prev) =>
      prev && prev.id === ideaId
        ? { ...prev, comments: [comment, ...prev.comments] }
        : prev
    );
  };

  const handleToggleIdeaLike = (ideaId: string) => {
    setIdeas((prev) =>
      prev.map((item) =>
        item.id === ideaId
          ? { ...item, likesCount: item.likesCount + 1 }
          : item
      )
    );
  };

  // E-Library Handlers
  const handleAddLibraryItem = (newItem: LibraryItem) => {
    setLibraryItems((prev) => [newItem, ...prev]);
  };

  const handleOpenIdeaReader = (idea: IdeaItem) => {
    setIdeas((prev) =>
      prev.map((i) => (i.id === idea.id ? { ...i, viewsCount: i.viewsCount + 1 } : i))
    );
    setSelectedIdeaForReader({ ...idea, viewsCount: idea.viewsCount + 1 });
  };

  const handleDownloadIdea = (idea: IdeaItem) => {
    setIdeas((prev) =>
      prev.map((i) =>
        i.id === idea.id ? { ...i, downloadsCount: (i.downloadsCount || 0) + 1 } : i
      )
    );
  };

  const handleOpenLibraryReader = (item: LibraryItem) => {
    setLibraryItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, viewsCount: i.viewsCount + 1 } : i))
    );
    setSelectedLibraryItemForReader({ ...item, viewsCount: item.viewsCount + 1 });
  };

  const handleOpenLibraryMedia = (item: LibraryItem) => {
    setLibraryItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, viewsCount: i.viewsCount + 1 } : i))
    );
    setSelectedLibraryItemForMedia({ ...item, viewsCount: item.viewsCount + 1 });
  };

  const handleDownloadLibraryItem = (item: LibraryItem) => {
    setLibraryItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, downloadsCount: i.downloadsCount + 1 } : i
      )
    );
  };

  // Meeting Management Handlers
  const handleSaveVenue = (venue: RegisteredVenue) => {
    setVenues((prev) => {
      const exists = prev.some((v) => v.id === venue.id);
      if (exists) {
        return prev.map((v) => (v.id === venue.id ? venue : v));
      }
      return [venue, ...prev];
    });
  };

  const handleApproveVenue = (venueId: string) => {
    setVenues((prev) =>
      prev.map((v) => (v.id === venueId ? { ...v, status: 'የጸደቀ' } : v))
    );
  };

  const handleSubmitMeeting = (record: MeetingRecord) => {
    setMeetings((prev) => [record, ...prev]);
  };

  const handleUpdateMeetingStatus = (
    meetingId: string,
    nextStatus: MeetingStatus,
    note: string
  ) => {
    const levelLabel =
      currentUser.role === 'HIBRET_LEADER'
        ? 'ህብረት'
        : currentUser.role === 'WOREDA_SUPER_ADMIN' ||
          currentUser.role === 'WOREDA_SECTOR_ADMIN'
        ? 'ወረዳ'
        : 'ክፍለ ከተማ';

    const now = new Date();
    const stamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;

    setMeetings((prev) =>
      prev.map((m) => {
        if (m.id !== meetingId) return m;
        return {
          ...m,
          status: nextStatus,
          reviewComment: note || m.reviewComment,
          approvalTrail: [
            ...m.approvalTrail,
            {
              level: levelLabel,
              actorName: currentUser.name,
              action: `ሁኔታ ወደ "${nextStatus}" ተቀየረ${note ? ` — ${note}` : ''}`,
              timestamp: stamp,
            },
          ],
        };
      })
    );
  };

  const handlePublishAgenda = (agenda: MeetingAgenda) => {
    setAgendas((prev) => [agenda, ...prev]);
  };

  const handleAddMemberToUnit = (unitId: string, member: MeetingMember) => {
    setLeaderUnits((prev) =>
      prev.map((u) =>
        u.id === unitId ? { ...u, members: [...u.members, member] } : u
      )
    );
  };

  const handleUpdateMemberPin = (unitId: string, memberId: string, pin: string) => {
    setLeaderUnits((prev) =>
      prev.map((u) =>
        u.id === unitId
          ? {
              ...u,
              members: u.members.map((m) =>
                m.id === memberId ? { ...m, attendancePin: pin } : m
              ),
            }
          : u
      )
    );
  };

  // HRMS Module 3 Handlers
  const handleAddSupporterApp = (app: SupporterApplication) => {
    setSupporterApps((prev) => [app, ...prev]);
  };

  const handleAddActiveMember = (member: MemberProfile) => {
    setHrmsMembers((prev) => [member, ...prev]);
  };

  const handleApproveSupporter = (appId: string) => {
    const app = supporterApps.find((a) => a.id === appId);
    if (!app) return;
    setSupporterApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'ጸድቆ ነባር አባል ሆኗል' } : a))
    );
    const promoted: MemberProfile = {
      id: `hrms-${Date.now()}`,
      partyMemberId: `PP-AK-${Math.floor(5000 + Math.random() * 4000)}`,
      nationalId: app.nationalId,
      fullName: app.fullName,
      gender: app.gender,
      age: app.age,
      phone: app.phone,
      educationLevel: app.educationLevel,
      socialBase: app.socialBase,
      woredaId: app.woredaId,
      woredaName: app.woredaName,
      hibretName: 'ህብረት 01',
      familyName: 'ብልፅግና ቤተሰብ 01',
      tier: 'ነባር አባል',
      joinedDate: new Date().toISOString().split('T')[0],
      attendanceRate: 100,
      duesPaidPercent: 100,
      status: 'ንቁ',
    };
    setHrmsMembers((prev) => [promoted, ...prev]);
  };

  const handleRejectSupporter = (appId: string) => {
    setSupporterApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'ውድቅ የተደረገ' } : a))
    );
  };

  const handleNominateCadre = (
    memberId: string,
    tier: MemberTier,
    recognitionNote: string
  ) => {
    setHrmsMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              tier,
              verifiedBy: currentUser.name,
              verifiedAt: new Date().toISOString().split('T')[0],
              recognitionNote,
            }
          : m
      )
    );
  };

  const handleCreateTask = (task: TaskAssignment) => {
    setTasks((prev) => [task, ...prev]);
  };

  const handleSubmitTaskGpsReport = (
    taskId: string,
    lat: number,
    lng: number,
    reportSummary: string
  ) => {
    const now = new Date();
    const stamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'ሪፖርት ተልኳል',
              fieldReportSummary: reportSummary,
              gpsCheckIn: {
                lat,
                lng,
                timestamp: stamp,
                locationNote: t.targetLocationName,
              },
            }
          : t
      )
    );
  };

  const handleAddTaskFeedback = (taskId: string, feedback: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: 'ተጠናቋል', leadershipFeedback: feedback }
          : t
      )
    );
  };

  const currentUserVenue =
    currentUser.role === 'FAMILY_LEADER'
      ? venues.find((v) => v.entityType === 'FAMILY' && v.entityId === currentUser.familyId)
      : currentUser.role === 'HIBRET_LEADER'
      ? venues.find((v) => v.entityType === 'HIBRET' && v.entityId === currentUser.hibretId)
      : undefined;

  // Standalone 1-Page All Portals Hub for Clients
  if (isPortalsHubOpen) {
    return (
      <PortalsHub
        onEnterAdminPortal={(user, mod) => {
          setCurrentUser(user);
          if (mod) setActiveModule(mod);
          setIsLeaderPortalOpen(false);
          setIsPublicSupporterFormOpen(false);
          setIsPortalsHubOpen(false);
        }}
        onEnterLeaderPortal={(unitId) => {
          setLeaderPortalUnitId(unitId);
          setIsPortalsHubOpen(false);
          setIsPublicSupporterFormOpen(false);
          setIsLeaderPortalOpen(true);
        }}
        onEnterPublicForm={() => {
          setIsPortalsHubOpen(false);
          setIsLeaderPortalOpen(false);
          setIsPublicOpinionPortalOpen(false);
          setIsPublicSupporterFormOpen(true);
        }}
        onEnterPublicOpinion={() => {
          setIsPortalsHubOpen(false);
          setIsLeaderPortalOpen(false);
          setIsPublicSupporterFormOpen(false);
          setActivePublicQuizId(null);
          setIsPublicOpinionPortalOpen(true);
        }}
        onEnterPublicQuiz={() => {
          setIsPortalsHubOpen(false);
          setIsLeaderPortalOpen(false);
          setIsPublicSupporterFormOpen(false);
          setIsPublicOpinionPortalOpen(false);
          setServicePortalMode(null);
          setActivePublicQuizId(competitions[0]?.id || 'cmp-1');
        }}
        onEnterServicePortal={(mode) => {
          setIsPortalsHubOpen(false);
          setIsLeaderPortalOpen(false);
          setIsPublicSupporterFormOpen(false);
          setIsPublicOpinionPortalOpen(false);
          setActivePublicQuizId(null);
          setActivePublicSurveyId(null);
          setServicePortalMode(mode);
        }}
        onEnterPublicSurvey={() => {
          setIsPortalsHubOpen(false);
          setIsLeaderPortalOpen(false);
          setIsPublicSupporterFormOpen(false);
          setIsPublicOpinionPortalOpen(false);
          setActivePublicQuizId(null);
          setServicePortalMode(null);
          setActivePublicSurveyId(surveys[0]?.id || 'srv-1');
        }}
        onBack={() => setIsPortalsHubOpen(false)}
      />
    );
  }

  const handleSaveSurvey = (saved: SurveyForm) => {
    setSurveys((prev) => {
      const exists = prev.some((s) => s.id === saved.id);
      return exists ? prev.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...prev];
    });
  };

  const handleDeleteSurvey = (id: string) => {
    setSurveys((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleSurveyActive = (id: string) => {
    setSurveys((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const handleSubmitSurvey = (submission: SurveySubmission) => {
    setSurveySubmissions((prev) => [submission, ...prev]);
  };

  // Standalone Public Survey Form Page
  if (activePublicSurveyId) {
    const activeSurvey =
      surveys.find((s) => s.id === activePublicSurveyId) || surveys[0];
    if (activeSurvey) {
      return (
        <PublicSurveyFormPage
          survey={activeSurvey}
          allSurveys={surveys}
          woredas={woredas}
          onSelectSurvey={(id) => setActivePublicSurveyId(id)}
          onSubmitSurvey={handleSubmitSurvey}
          onExit={() => {
            setActivePublicSurveyId(null);
            setIsPortalsHubOpen(true);
          }}
        />
      );
    }
  }

  const handleSubmitPublicOpinion = (item: PublicOpinionItem) => {
    setPublicOpinions((prev) => [item, ...prev]);
  };

  const handleReplyPublicOpinion = (id: string, replyText: string) => {
    setPublicOpinions((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              status: 'ምላሽ የተሰጠበት',
              replyText,
              repliedBy: currentUser.name,
              repliedAt: new Date().toISOString().split('T')[0],
            }
          : o
      )
    );
  };

  const handleCreateCompetition = (comp: QuizCompetition) => {
    setCompetitions((prev) => [comp, ...prev]);
  };

  const handleSubmitServiceTicket = (ticket: ServiceTicket) => {
    setServiceTickets((prev) => [ticket, ...prev]);
  };

  const handleUpdateServiceTicket = (
    id: string,
    status: TicketStatus,
    responseNote: string
  ) => {
    setServiceTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              responseNote: responseNote || t.responseNote,
              respondedBy: currentUser.name,
              respondedAt: new Date().toISOString().split('T')[0],
            }
          : t
      )
    );
  };

  const handleSubmitAppointment = (apt: AppointmentRequest) => {
    setAppointments((prev) => [apt, ...prev]);
  };

  const handleUpdateAppointment = (
    id: string,
    status: AppointmentStatus,
    officeNote: string,
    newDate?: string
  ) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              requestedDate: newDate || a.requestedDate,
              officeNote: officeNote || a.officeNote,
              handledBy: currentUser.name,
            }
          : a
      )
    );
  };

  // Standalone Public Service Pages (Complaint / Anonymous Tip / Appointment / Status Track)
  if (servicePortalMode) {
    return (
      <PublicServicePortal
        mode={servicePortalMode}
        woredas={woredas}
        tickets={serviceTickets}
        appointments={appointments}
        onSubmitTicket={handleSubmitServiceTicket}
        onSubmitAppointment={handleSubmitAppointment}
        onSwitchMode={(nextMode) => setServicePortalMode(nextMode)}
        onExit={() => {
          setServicePortalMode(null);
          setIsPortalsHubOpen(true);
        }}
      />
    );
  }

  // Standalone Public Opinion Form Page (Link / QR)
  if (isPublicOpinionPortalOpen) {
    return (
      <PublicOpinionFormPage
        woredas={woredas}
        opinions={publicOpinions}
        onSubmitOpinion={handleSubmitPublicOpinion}
        onExit={() => {
          setIsPublicOpinionPortalOpen(false);
          setIsPortalsHubOpen(true);
        }}
      />
    );
  }

  // Standalone Shareable Public Q&A Runner Page (No registration, 1 question at a time)
  if (activePublicQuizId) {
    const activeComp =
      competitions.find((c) => c.id === activePublicQuizId) || competitions[0];
    if (activeComp) {
      return (
        <PublicQuizRunnerPage
          competition={activeComp}
          allCompetitions={competitions}
          onSelectCompetition={(id) => setActivePublicQuizId(id)}
          onExit={() => {
            setActivePublicQuizId(null);
            setIsPortalsHubOpen(true);
          }}
        />
      );
    }
  }

  // Standalone Public Supporter Self-Application Form (አባሉ የሚያመለክትበት)
  if (isPublicSupporterFormOpen) {
    return (
      <PublicSupporterForm
        woredas={woredas}
        existingMembers={hrmsMembers}
        onSubmitApplication={handleAddSupporterApp}
        onExit={() => {
          setIsPublicSupporterFormOpen(false);
          setActiveModule('hrms');
        }}
      />
    );
  }

  // Standalone Dedicated Portal for Each Family & Hibret Leader
  if (isLeaderPortalOpen) {
    return (
      <>
        <LeaderPortal
          units={leaderUnits}
          initialUnitId={leaderPortalUnitId}
          venues={venues}
          meetings={meetings}
          agendas={agendas}
          tasks={tasks}
          onSaveVenue={handleSaveVenue}
          onSubmitMeeting={handleSubmitMeeting}
          onAddMemberToUnit={handleAddMemberToUnit}
          onUpdateMemberPin={handleUpdateMemberPin}
          onOpenMeetingDetail={(meeting) => setSelectedMeeting(meeting)}
          onOpenTaskDetail={(task) => setSelectedTask(task)}
          onExitPortal={() => {
            setIsLeaderPortalOpen(false);
            if (currentUser.role === 'FAMILY_LEADER' || currentUser.role === 'HIBRET_LEADER') {
              setCurrentUser(PRESET_USERS[0]);
            }
            setActiveModule('meetings');
          }}
        />
        <MeetingDetailModal
          isOpen={selectedMeeting !== null}
          onClose={() => setSelectedMeeting(null)}
          meeting={selectedMeeting}
          currentUser={
            currentUser.role === 'FAMILY_LEADER' || currentUser.role === 'HIBRET_LEADER'
              ? currentUser
              : PRESET_USERS[4]
          }
          onUpdateStatus={handleUpdateMeetingStatus}
        />
        <TaskDetailModal
          isOpen={selectedTask !== null}
          onClose={() => setSelectedTask(null)}
          task={selectedTask}
          canSubmitReport={true}
          canGiveFeedback={false}
          onSubmitGpsReport={handleSubmitTaskGpsReport}
          onAddFeedback={handleAddTaskFeedback}
        />
      </>
    );
  }

  // Render role-appropriate main overview dashboard
  const renderDashboard = () => {
    if (isSuperAdmin) {
      return (
        <SubcitySuperAdminDashboard
          currentUser={currentUser}
          documents={documents}
          sectors={sectors}
          woredas={woredas}
          onOpenUpload={(prefill) => {
            if (prefill) {
              setUploadPrefill(prefill);
            } else {
              setUploadPrefill({});
            }
            setIsUploadOpen(true);
          }}
          onOpenQR={handleOpenQR}
          onOpenFeedback={(doc) => setFeedbackDoc(doc)}
        />
      );
    }

    if (isSubcitySector) {
      return (
        <SubcitySectorDashboard
          currentUser={currentUser}
          documents={documents}
          onOpenUpload={() => setIsUploadOpen(true)}
          onOpenQR={handleOpenQR}
          onOpenFeedback={(doc) => setFeedbackDoc(doc)}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />
      );
    }

    if (isWoredaSuper) {
      return (
        <WoredaSuperAdminDashboard
          currentUser={currentUser}
          documents={documents}
          sectors={sectors}
          onOpenUpload={() => setIsUploadOpen(true)}
          onOpenQR={handleOpenQR}
          onOpenFeedback={(doc) => setFeedbackDoc(doc)}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />
      );
    }

    // Woreda Sector Admin
    return (
      <WoredaSectorDashboard
        currentUser={currentUser}
        documents={documents}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenQR={handleOpenQR}
        onOpenFeedback={(doc) => setFeedbackDoc(doc)}
        onReuploadRevised={handleReuploadRevised}
      />
    );
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col md:flex-row font-sans">
      {/* Desktop & Mobile Drawer Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        currentUser={currentUser}
        onLogout={() => setIsPortalsHubOpen(true)}
        onOpenSwitchRole={() => setIsRoleSwitcherOpen(true)}
        docCount={roleFilteredDocs.length}
        trendCount={trends.length}
        ideaCount={ideas.length}
        libraryCount={libraryItems.length}
        meetingCount={meetings.length}
        memberCount={hrmsMembers.length}
        opinionCount={publicOpinions.length}
        competitionCount={competitions.length}
        surveysCount={surveys.length}
        complaintsCount={serviceTickets.length + appointments.length}
        revisionCount={revisionCount}
        activeModule={activeModule}
        onSelectModule={(mod) => setActiveModule(mod)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen pb-8">
        {/* Unified Quiet Header */}
        <Header
          onOpenSidebar={() => setIsSidebarOpen(true)}
          currentUser={currentUser}
          onOpenSwitchRole={() => setIsRoleSwitcherOpen(true)}
          activeModule={activeModule}
          onOpenPortalsHub={() => setIsPortalsHubOpen(true)}
        />

        {/* Active Page Body - Modern Full-Width SaaS Workspace */}
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-5 transition-all">
          {activeModule === 'dms' && renderDashboard()}

          {activeModule === 'trends' && (
            <SubcitySuperAdminTrends
              currentUser={currentUser}
              trends={trends}
              sectors={sectors}
              woredas={woredas}
              onOpenRegister={(prefill) => {
                if (prefill) setTrendRegisterPrefill(prefill);
                else setTrendRegisterPrefill({});
                setIsTrendRegisterOpen(true);
              }}
              onOpenDetail={(trend) => setSelectedTrend(trend)}
              onOpenExecutiveReport={() => setIsExecutiveReportOpen(true)}
            />
          )}

          {activeModule === 'meetings' && (
            <MeetingsDashboard
              currentUser={currentUser}
              meetings={meetings}
              venues={venues}
              agendas={agendas}
              onOpenRegisterVenue={() => setIsVenueModalOpen(true)}
              onOpenSubmitMeeting={(type) => setSubmitMeetingType(type)}
              onOpenMeetingDetail={(meeting) => setSelectedMeeting(meeting)}
              onOpenAgendaBroadcast={(type) => setAgendaBroadcastType(type)}
              onApproveVenue={handleApproveVenue}
              onOpenLeaderPortal={() => setIsLeaderPortalOpen(true)}
            />
          )}

          {activeModule === 'hrms' && (
            <HrmsDashboard
              currentUser={currentUser}
              members={hrmsMembers}
              supporterApps={supporterApps}
              tasks={tasks}
              onOpenRegisterMember={() => setIsRegisterMemberOpen(true)}
              onOpenPublicSupporterForm={() => setIsPublicSupporterFormOpen(true)}
              onOpenNominateCadre={(member) => setNominateMember(member)}
              onApproveSupporter={handleApproveSupporter}
              onRejectSupporter={handleRejectSupporter}
              onOpenAssignTask={() => setIsAssignTaskOpen(true)}
              onOpenTaskDetail={(task) => setSelectedTask(task)}
            />
          )}

          {activeModule === 'ideabank' && (
            <IdeaBankDashboard
              currentUser={currentUser}
              ideas={ideas}
              onOpenShareModal={() => setIsIdeaShareOpen(true)}
              onOpenReader={handleOpenIdeaReader}
              onDownloadIdea={handleDownloadIdea}
            />
          )}

          {activeModule === 'elibrary' && (
            <ELibraryDashboard
              currentUser={currentUser}
              items={libraryItems}
              onOpenUploadModal={() => setIsLibraryUploadOpen(true)}
              onOpenReader={handleOpenLibraryReader}
              onOpenMedia={handleOpenLibraryMedia}
              onDownloadItem={handleDownloadLibraryItem}
            />
          )}

          {activeModule === 'public_opinion' && (
            <PublicOpinionDashboard
              currentUser={currentUser}
              opinions={publicOpinions}
              onReplyOpinion={handleReplyPublicOpinion}
              onOpenPublicForm={() => setIsPublicOpinionPortalOpen(true)}
            />
          )}

          {activeModule === 'qa_competition' && (
            <QaCompetitionDashboard
              currentUser={currentUser}
              competitions={competitions}
              onCreateCompetition={handleCreateCompetition}
              onOpenPublicQuiz={(compId) => setActivePublicQuizId(compId)}
            />
          )}

          {activeModule === 'surveys' && (
            <SurveysDashboard
              currentUser={currentUser}
              surveys={surveys}
              submissions={surveySubmissions}
              onSaveSurvey={handleSaveSurvey}
              onDeleteSurvey={handleDeleteSurvey}
              onToggleSurveyActive={handleToggleSurveyActive}
              onOpenPublicSurvey={(id) => setActivePublicSurveyId(id)}
            />
          )}

          {activeModule === 'complaints' && (
            <ServiceComplaintsDashboard
              currentUser={currentUser}
              tickets={serviceTickets}
              onUpdateTicket={handleUpdateServiceTicket}
              onOpenPublicPortal={(mode) => setServicePortalMode(mode)}
            />
          )}
          {activeModule === 'appointments' && (
            <AppointmentsDashboard
              currentUser={currentUser}
              appointments={appointments}
              onUpdateAppointment={handleUpdateAppointment}
              onOpenPublicAppointmentForm={() => setServicePortalMode('APPOINTMENT')}
            />
          )}
        </main>
      </div>

      {/* Upload Document Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => {
          setIsUploadOpen(false);
          setUploadPrefill({});
        }}
        onAddDocument={handleAddDocument}
        currentUser={currentUser}
        defaultLevel={uploadPrefill.level || roleScopeText}
        defaultWoredaId={uploadPrefill.woredaId || currentUser.woredaId || 'wor-04'}
        defaultSector={uploadPrefill.sector}
      />

      {/* Printable QR Code Certificate Modal */}
      <QRCodeModal
        isOpen={qrModalData.isOpen}
        onClose={() => setQrModalData((prev) => ({ ...prev, isOpen: false }))}
        title={qrModalData.title}
        code={qrModalData.code}
        type={qrModalData.type}
        metadata={qrModalData.metadata}
      />

      {/* QR Verifier Modal */}
      <QRVerifierModal
        isOpen={isVerifierOpen}
        onClose={() => setIsVerifierOpen(false)}
        documents={documents}
      />

      {/* Feedback & Review Modal */}
      <FeedbackModal
        isOpen={feedbackDoc !== null}
        onClose={() => setFeedbackDoc(null)}
        document={feedbackDoc}
        onAddFeedback={handleAddFeedback}
        currentUser={currentUser}
        onReuploadRevised={handleReuploadRevised}
      />

      {/* Trend Register Modal */}
      <TrendRegisterModal
        isOpen={isTrendRegisterOpen}
        onClose={() => setIsTrendRegisterOpen(false)}
        onAddTrend={handleAddTrend}
        currentUser={currentUser}
        prefill={trendRegisterPrefill}
      />

      {/* Trend Detail & Leadership Directive Modal */}
      <TrendDetailModal
        isOpen={selectedTrend !== null}
        onClose={() => setSelectedTrend(null)}
        trend={selectedTrend}
        currentUser={currentUser}
        onUpdateFeedback={handleUpdateTrendFeedback}
      />

      {/* 1-Page Executive Trend Briefing Report Modal */}
      <TrendExecutiveReportModal
        isOpen={isExecutiveReportOpen}
        onClose={() => setIsExecutiveReportOpen(false)}
        trends={trends}
      />

      {/* Role Switcher Dialog */}
      <RoleSwitcherModal
        isOpen={isRoleSwitcherOpen}
        onClose={() => setIsRoleSwitcherOpen(false)}
        currentUser={currentUser}
        onSelectUser={(u) => {
          setCurrentUser(u);
          setActiveTab('overview');
          if (u.role === 'FAMILY_LEADER') {
            setLeaderPortalUnitId('unit-fam-04-01');
            setIsLeaderPortalOpen(true);
          } else if (u.role === 'HIBRET_LEADER') {
            setLeaderPortalUnitId('unit-hib-04-01');
            setIsLeaderPortalOpen(true);
          } else {
            setIsLeaderPortalOpen(false);
            if (u.role === 'SUBCITY_AZMAMIYA_SUBMITTER') {
              setActiveModule('trends');
            } else if (
              activeModule === 'trends' &&
              (u.role === 'SUBCITY_SECTOR_ADMIN' || u.role === 'WOREDA_SECTOR_ADMIN') &&
              u.sectorName !== 'የፖለቲካ ዘርፍ'
            ) {
              setActiveModule('dms');
            }
          }
        }}
      />

      {/* Idea Share Modal */}
      <IdeaShareModal
        isOpen={isIdeaShareOpen}
        onClose={() => setIsIdeaShareOpen(false)}
        currentUser={currentUser}
        onAddIdea={handleAddIdea}
      />

      {/* Idea Reader Modal */}
      <IdeaReaderModal
        isOpen={selectedIdeaForReader !== null}
        onClose={() => setSelectedIdeaForReader(null)}
        idea={selectedIdeaForReader}
        currentUser={currentUser}
        onAddComment={handleAddIdeaComment}
        onToggleLike={handleToggleIdeaLike}
      />

      {/* E-Library Reader Modal */}
      <ELibraryReaderModal
        isOpen={selectedLibraryItemForReader !== null}
        onClose={() => setSelectedLibraryItemForReader(null)}
        item={selectedLibraryItemForReader}
      />

      {/* E-Library Media Modal (Video/Audio/Photos) */}
      <ELibraryMediaModal
        isOpen={selectedLibraryItemForMedia !== null}
        onClose={() => setSelectedLibraryItemForMedia(null)}
        item={selectedLibraryItemForMedia}
      />

      {/* E-Library Resource Ingestion / Upload Modal */}
      <ELibraryUploadModal
        isOpen={isLibraryUploadOpen}
        onClose={() => setIsLibraryUploadOpen(false)}
        currentUser={currentUser}
        onAddItem={handleAddLibraryItem}
      />

      {/* Meeting Management Modals */}
      <VenueRegistrationModal
        isOpen={isVenueModalOpen}
        onClose={() => setIsVenueModalOpen(false)}
        currentUser={currentUser}
        existingVenue={currentUserVenue}
        onSaveVenue={handleSaveVenue}
      />

      <MeetingSubmitModal
        isOpen={submitMeetingType !== null}
        onClose={() => setSubmitMeetingType(null)}
        currentUser={currentUser}
        meetingType={submitMeetingType || 'FAMILY_MONTHLY'}
        registeredVenue={currentUserVenue}
        activeAgenda={agendas.find(
          (a) => a.meetingType === (submitMeetingType || 'FAMILY_MONTHLY')
        )}
        onOpenRegisterVenue={() => setIsVenueModalOpen(true)}
        onSubmitMeeting={handleSubmitMeeting}
      />

      <MeetingDetailModal
        isOpen={selectedMeeting !== null}
        onClose={() => setSelectedMeeting(null)}
        meeting={selectedMeeting}
        currentUser={currentUser}
        onUpdateStatus={handleUpdateMeetingStatus}
      />

      <AgendaBroadcastModal
        isOpen={agendaBroadcastType !== null}
        onClose={() => setAgendaBroadcastType(null)}
        currentUser={currentUser}
        defaultType={agendaBroadcastType || 'FAMILY_MONTHLY'}
        onPublishAgenda={handlePublishAgenda}
      />

      {/* HRMS Module 3 Modals */}
      <MemberRegisterModal
        isOpen={isRegisterMemberOpen}
        onClose={() => setIsRegisterMemberOpen(false)}
        currentUser={currentUser}
        woredas={woredas}
        existingMembers={hrmsMembers}
        onAddSupporterApp={handleAddSupporterApp}
        onAddActiveMember={handleAddActiveMember}
      />

      <CadreNominationModal
        isOpen={nominateMember !== null}
        onClose={() => setNominateMember(null)}
        member={nominateMember}
        onNominate={handleNominateCadre}
      />

      <TaskAssignModal
        isOpen={isAssignTaskOpen}
        onClose={() => setIsAssignTaskOpen(false)}
        currentUser={currentUser}
        members={hrmsMembers}
        woredas={woredas}
        onCreateTask={handleCreateTask}
      />

      <TaskDetailModal
        isOpen={selectedTask !== null}
        onClose={() => setSelectedTask(null)}
        task={selectedTask}
        canSubmitReport={isWoredaSuper || isWoredaSector}
        canGiveFeedback={true}
        onSubmitGpsReport={handleSubmitTaskGpsReport}
        onAddFeedback={handleAddTaskFeedback}
      />
    </div>
  );
};

export default App;
