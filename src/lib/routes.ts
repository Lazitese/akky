import { PRESET_USERS, User } from '../types/auth';
import { ActiveModuleType } from '../components/Sidebar';
import { PublicServiceMode } from '../components/complaints/PublicServicePortal';

export type ResolvedRoute =
  | { view: 'HUB' }
  | { view: 'ADMIN'; user: User; module: ActiveModuleType }
  | { view: 'LEADER'; unitId: string }
  | { view: 'PUBLIC_SUPPORTER' }
  | { view: 'PUBLIC_OPINION' }
  | { view: 'PUBLIC_QUIZ'; quizId?: string }
  | { view: 'PUBLIC_SERVICE'; mode: PublicServiceMode }
  | { view: 'PUBLIC_SURVEY'; surveyId?: string };

const MODULE_TO_SLUG: Record<ActiveModuleType, string> = {
  dms: 'dms',
  trends: 'azmamiya',
  meetings: 'meetings',
  ideabank: 'idea-bank',
  elibrary: 'e-library',
  public_opinion: 'public-opinion',
  qa_competition: 'qa-competition',
  hrms: 'members',
  surveys: 'surveys',
  complaints: 'complaints',
  appointments: 'appointments',
};

const SLUG_TO_MODULE: Record<string, ActiveModuleType> = {
  dashboard: 'dms',
  dms: 'dms',
  azmamiya: 'trends',
  trends: 'trends',
  meetings: 'meetings',
  'idea-bank': 'ideabank',
  ideabank: 'ideabank',
  'e-library': 'elibrary',
  elibrary: 'elibrary',
  'public-opinion': 'public_opinion',
  'qa-competition': 'qa_competition',
  members: 'hrms',
  hrms: 'hrms',
  surveys: 'surveys',
  complaints: 'complaints',
  appointments: 'appointments',
  qetero: 'appointments',
};

export function getRoleBasePath(user: User): string {
  switch (user.role) {
    case 'SUBCITY_SUPER_ADMIN':
      return '/subcity';
    case 'SUBCITY_SECTOR_ADMIN':
      return user.sectorName === 'የፖለቲካ ዘርፍ' ? '/subcity/sector' : '/subcity/sector-org';
    case 'SUBCITY_AZMAMIYA_SUBMITTER':
      return '/subcity/azmamiya-submitter';
    case 'WOREDA_SUPER_ADMIN':
      return '/woreda';
    case 'WOREDA_SECTOR_ADMIN':
      return '/woreda/political';
    case 'HIBRET_LEADER':
      return '/leader/hibret';
    case 'FAMILY_LEADER':
      return '/leader/family';
    default:
      return '/subcity';
  }
}

export function buildAdminPath(user: User, module: ActiveModuleType): string {
  const base = getRoleBasePath(user);
  const slug = MODULE_TO_SLUG[module] || 'dms';
  if (slug === 'dms' && (base === '/subcity' || base === '/woreda')) {
    return `${base}/dashboard`;
  }
  return `${base}/${slug}`;
}

export function buildRoutePath(route: ResolvedRoute): string {
  switch (route.view) {
    case 'HUB':
      return '/';
    case 'ADMIN':
      return buildAdminPath(route.user, route.module);
    case 'LEADER':
      return route.unitId.includes('hib') ? '/leader/hibret' : '/leader/family';
    case 'PUBLIC_SUPPORTER':
      return '/public/supporter';
    case 'PUBLIC_OPINION':
      return '/public/opinion';
    case 'PUBLIC_QUIZ':
      return route.quizId ? `/public/quiz/${route.quizId}` : '/public/quiz';
    case 'PUBLIC_SERVICE':
      if (route.mode === 'COMPLAINT') return '/public/complaint';
      if (route.mode === 'TIP') return '/public/tip';
      if (route.mode === 'APPOINTMENT') return '/public/appointment';
      return '/public/complaint';
    case 'PUBLIC_SURVEY':
      return route.surveyId ? `/public/survey/${route.surveyId}` : '/public/survey';
  }
}

export function parsePathname(pathname: string): ResolvedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/portals') {
    return { view: 'HUB' };
  }

  const parts = clean.split('/').filter(Boolean);
  const [p0, p1, p2] = parts;

  // Standalone Public Routes
  if (p0 === 'public') {
    if (p1 === 'supporter') return { view: 'PUBLIC_SUPPORTER' };
    if (p1 === 'opinion') return { view: 'PUBLIC_OPINION' };
    if (p1 === 'quiz') return { view: 'PUBLIC_QUIZ', quizId: p2 };
    if (p1 === 'complaint') return { view: 'PUBLIC_SERVICE', mode: 'COMPLAINT' };
    if (p1 === 'tip') return { view: 'PUBLIC_SERVICE', mode: 'TIP' };
    if (p1 === 'appointment') return { view: 'PUBLIC_SERVICE', mode: 'APPOINTMENT' };
    if (p1 === 'survey') return { view: 'PUBLIC_SURVEY', surveyId: p2 };
    return { view: 'HUB' };
  }

  // Dedicated Leader Portals
  if (p0 === 'leader') {
    if (p1 === 'hibret') return { view: 'LEADER', unitId: 'unit-hib-04-01' };
    return { view: 'LEADER', unitId: 'unit-fam-04-01' };
  }

  const superAdmin = PRESET_USERS.find((u) => u.role === 'SUBCITY_SUPER_ADMIN') || PRESET_USERS[0];
  const subcityPol = PRESET_USERS.find((u) => u.username === 'subcity_pol') || PRESET_USERS[1];
  const subcityOrg = PRESET_USERS.find((u) => u.username === 'subcity_org') || PRESET_USERS[2];
  const subcityAzm =
    PRESET_USERS.find((u) => u.role === 'SUBCITY_AZMAMIYA_SUBMITTER') || PRESET_USERS[3];
  const woredaAdmin = PRESET_USERS.find((u) => u.role === 'WOREDA_SUPER_ADMIN') || PRESET_USERS[4];
  const woredaPol = PRESET_USERS.find((u) => u.username === 'woreda04_pol') || PRESET_USERS[5];

  // /dashboard shorthand -> Subcity Super Admin dashboard
  if (p0 === 'dashboard') {
    return { view: 'ADMIN', user: superAdmin, module: SLUG_TO_MODULE[p1 || 'dms'] || 'dms' };
  }

  // /subcity/...
  if (p0 === 'subcity') {
    if (p1 === 'sector') {
      return {
        view: 'ADMIN',
        user: subcityPol,
        module: SLUG_TO_MODULE[p2 || 'azmamiya'] || 'trends',
      };
    }
    if (p1 === 'sector-org') {
      const mod = SLUG_TO_MODULE[p2 || 'dms'] || 'dms';
      return {
        view: 'ADMIN',
        user: subcityOrg,
        module: mod === 'trends' ? 'dms' : mod,
      };
    }
    if (p1 === 'azmamiya-submitter') {
      return {
        view: 'ADMIN',
        user: subcityAzm,
        module: SLUG_TO_MODULE[p2 || 'azmamiya'] || 'trends',
      };
    }
    return {
      view: 'ADMIN',
      user: superAdmin,
      module: SLUG_TO_MODULE[p1 || 'dashboard'] || 'dms',
    };
  }

  // /woreda/...
  if (p0 === 'woreda') {
    if (p1 === 'political') {
      return {
        view: 'ADMIN',
        user: woredaPol,
        module: SLUG_TO_MODULE[p2 || 'azmamiya'] || 'trends',
      };
    }
    return {
      view: 'ADMIN',
      user: woredaAdmin,
      module: SLUG_TO_MODULE[p1 || 'dashboard'] || 'dms',
    };
  }

  return { view: 'HUB' };
}
