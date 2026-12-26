'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAppAuth } from '@/providers/AppAuthProvider';

import Sidebar, { type AdminSection } from './sidebar';
import Topbar from './topbar';
import DashboardContent from './dashboardContent';
import QuestionBankPage from '@/features/admin/question-bank/pages/QuestionBankPage';
import QuestionBankDetailPage from '@/features/admin/question-bank/pages/QuestionBankDetail';
import AdminJobsPage from '@/features/admin/jobs/pages/AdminJobsPage';
import AdminBlogsPage from '@/features/admin/blogs/pages/AdminBlogsPage';
import AdminSessionsPage from '@/features/admin/sessions/pages/AdminSessionsPage';
import QuizPreviewContent from '@/features/admin/quiz/pages/quizPreviewContent';
import QuizzesContent from '../../quiz/pages/quizList';
import QuizEdit from '../../quiz/components/QuizEdit';
import QuizForm from '../../quiz/pages/QuizForm';
import TestsContent from '../../test/pages/TestList';
import TestEdit from '../../test/pages/TestEdit';
import CreateTest from '../../test/components/CreateTest';
import CodingProblemPreviewPage from '@/features/admin/coding-problems/pages/codingProblemPreviewPage';
import CodingProblemsPage from '@/features/admin/coding-problems/pages/codingProblemsPage';
import CodingProblemEditorPage from '@/features/admin/coding-problems/pages/codingProblemEditorPage';
import AdminEventsPage from '@/features/admin/Events/components/AdminEventsPage';
import AdminNotificationsPage from '@/features/admin/notifications/pages/AdminNotificationsPage';
import AdminRequestsPage from '@/features/admin/requests/pages/AdminRequestsPage';
import QuizReportPage from '@/features/admin/quiz/pages/QuizReportPage';
import AdminQuizReview from '../../quiz/pages/adminQuizReview';
import AdminTechShopPage from "@/features/admin/tech-shop/pages/AdminTechShopPage";
import EmpleRewardsPage from '@/features/admin/rewards/pages/EmpleRewardsPage';
import TestReportPage from '@/features/admin/test/pages/TestReportPage';
import AdminTeamPage from '@/features/admin/team/pages/AdminTeamPage';
import QuestionLibraryPage from '@/features/admin/question-bank/library/pages/QuestionLibraryPage';
import QuestionBankTabs from '@/features/admin/question-bank/library/components/QuestionBankTabs';


interface AppShellProps {
  initialSection?: AdminSection;
  quizId?: number;
  children?: React.ReactNode;
}

export default function AppShell({
  initialSection = 'dashboard',
  quizId,
  children,
}: AppShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { user, loading, isAdmin } = useAppAuth();
  console.log({
  loading,
  user,
  isAdmin,
  });

  const sectionFromUrl =
    (searchParams.get('section') as AdminSection) || initialSection;
  const quizIdFromUrl = searchParams.get('quizId');
  const questionBankIdFromUrl = searchParams.get('questionBankId');
  const testIdFromUrl = searchParams.get('testId');
  const codingProblemIdFromUrl =
  searchParams.get('codingProblemId');

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] =
    useState<AdminSection>(sectionFromUrl);
const [selectedQuestionBankId, setSelectedQuestionBankId] = useState<string | null>(questionBankIdFromUrl);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(
    quizId?.toString() || quizIdFromUrl
  );
  const [quizListRefreshKey, setQuizListRefreshKey] = useState(0);
  const [selectedReportQuizId, setSelectedReportQuizId] = useState<string | null>(
  null
);
const [selectedReviewAttemptId, setSelectedReviewAttemptId] = useState<string | null>(null);
  const [testListRefreshKey, setTestListRefreshKey] = useState(0);
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [selectedReportTestId, setSelectedReportTestId] = useState<string | null>(null);
  const [eventsSubPage, setEventsSubPage] = useState<'hackathon' | 'techfest' | 'our-hackathon' |'research-conference'| null>(null);


const [previewProblemId, setPreviewProblemId] =
  useState<string | null>(
    codingProblemIdFromUrl
  );
  useEffect(() => {
    // Wait until auth/role loading is completely finished before making any redirect decision
    if (loading) return;

    // 1. Unauthenticated -> redirect to login
    if (!user) {
      router.replace('/auth/login');
      return;
    }

    // 2. Authenticated non-admin -> redirect to user dashboard
    if (!isAdmin) {
      router.replace('/user/dashboard');
      return;
    }

    // 3. Admin user -> stay on admin dashboard
  }, [loading, user, isAdmin, router]);

  useEffect(() => {
  setActiveSection(sectionFromUrl);
  setSelectedQuizId(quizIdFromUrl);
  setSelectedQuestionBankId(questionBankIdFromUrl);
  setSelectedTestId(testIdFromUrl);
}, [
  sectionFromUrl,
  quizIdFromUrl,
  questionBankIdFromUrl,
  testIdFromUrl,
]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const updateUrl = ({
    section,
    quizId,
    questionBankId,
    testId,
    codingProblemId,
  }: {
    section: AdminSection;
    quizId?: string | null;
    questionBankId?: string | null;
    testId?: string | null;
    codingProblemId?: string | null;
  }) => {
    const params = new URLSearchParams();
    params.set('section', section);

    if (codingProblemId) {
  params.set(
    'codingProblemId',
    codingProblemId
  );
}

    if (quizId) {
      params.set('quizId', quizId);
    }

    if (questionBankId) {
      params.set('questionBankId', questionBankId);
    }

    if (testId) {
  params.set('testId', testId);
}
    router.push(`/dashboard?${params.toString()}`);
  };

  const handleSectionChange = (section: AdminSection) => {
    setActiveSection(section);
    setMobileOpen(false);

    if (section !== 'events') setEventsSubPage(null);

    const nextQuizId =
      section === 'quiz-edit' || section === 'quiz-preview'
        ? selectedQuizId
        : null;

    const nextQuestionBankId =
      section === 'question-bank-detail' ? selectedQuestionBankId : null;

    if (section !== 'question-bank-detail') {
      setSelectedQuestionBankId(null);
    }

    if (section !== 'quiz-edit' && section !== 'quiz-preview') {
      setSelectedQuizId(null);
    }

    updateUrl({
      section,
      quizId: nextQuizId,
      questionBankId: nextQuestionBankId,
    });
  };

  const goToQuestionBankList = () => {
    setActiveSection('question-bank');
    setSelectedQuestionBankId(null);
    updateUrl({ section: 'question-bank', questionBankId: null });
  };

  const goToQuizList = () => {
  setActiveSection('quizzes');
  setSelectedQuizId(null);
  setSelectedReportQuizId(null);
  updateUrl({ section: 'quizzes', quizId: null });
};

  const openQuizEdit = (id: string) => {
    setSelectedQuizId(id);
    setActiveSection('quiz-edit');
    updateUrl({ section: 'quiz-edit', quizId: id });
  };

  const openQuizPreview = (id: string) => {
    setSelectedQuizId(id);
    setActiveSection('quiz-preview');

    updateUrl({
      section: 'quiz-preview',
      quizId: id,
    });
  };


  const openCodingProblemEdit = (id: string) => {
  setSelectedProblemId(id);
  setActiveSection('coding-problem-edit');

   updateUrl({
    section:
      'coding-problem-edit',
    codingProblemId: id,
  });
};

   const openCodingProblemPreview = (
  id: string
) => {
  setPreviewProblemId(id);

  setActiveSection(
    'coding-problem-preview'
  );

  updateUrl({
    section:
      'coding-problem-preview',
       codingProblemId: id,
  });
};

  const openTestEdit = (id: string) => {
  setSelectedTestId(id);
  setActiveSection('test-edit');

  updateUrl({
    section: 'test-edit',
    testId: id,
  });
};

const openTestReport = (id: string) => {
  setSelectedReportTestId(id);
  setActiveSection('test-report' as AdminSection);
};


  const openQuizReport = (id: string) => {
  setSelectedReportQuizId(id);
  setActiveSection('quiz-report' as AdminSection);
};

const openAttemptReview = (attemptId: string) => {
  setSelectedReviewAttemptId(attemptId);
  setActiveSection('quiz-attempt-review' as AdminSection);
};

  const openQuestionBankDetail = (id: string) => {
    setSelectedQuestionBankId(id);
    setActiveSection('question-bank-detail');

    updateUrl({ section: 'question-bank-detail',
       questionBankId: id });
  };


  // The practice library lives under the Question Bank sidebar item.
  const sidebarSection: AdminSection =
    activeSection === 'question-library' ? 'question-bank' : activeSection;

  const renderContent = () => {
    switch (activeSection) {
      case 'quiz-preview':
        return selectedQuizId ? (
          <QuizPreviewContent
            quizId={selectedQuizId}
            onBack={() => {
              setQuizListRefreshKey((prev) => prev + 1);
              goToQuizList();
            }}
          />
        ) : (
          <QuizzesContent
            refreshKey={quizListRefreshKey}
            onCreateQuiz={() => handleSectionChange('quiz-create')}
            onEditQuiz={openQuizEdit}
            onPreviewQuiz={openQuizPreview}
            onViewReport={openQuizReport}
          />
        );

      case 'quizzes':
        return (
          <QuizzesContent
            refreshKey={quizListRefreshKey}
            onCreateQuiz={() => handleSectionChange('quiz-create')}
            onEditQuiz={openQuizEdit}
            onPreviewQuiz={openQuizPreview}
            onViewReport={openQuizReport}
          />
        );

        case 'quiz-report':
  return selectedReportQuizId ? (
    <QuizReportPage
      quizId={selectedReportQuizId}
      onBack={goToQuizList}
      onReviewAttempt={openAttemptReview}
    />
  ) : (
    <QuizzesContent
      refreshKey={quizListRefreshKey}
      onCreateQuiz={() => handleSectionChange('quiz-create')}
      onEditQuiz={openQuizEdit}
      onPreviewQuiz={openQuizPreview}
      onViewReport={openQuizReport}
    />
  );

      case 'quiz-edit':
        return selectedQuizId ? (
          <QuizEdit
            quizId={selectedQuizId}
            onClose={() => {
              setQuizListRefreshKey((prev) => prev + 1);
              goToQuizList();
            }}
          />
        ) : (
          <QuizzesContent
            refreshKey={quizListRefreshKey}
            onCreateQuiz={() => handleSectionChange('quiz-create')}
            onEditQuiz={openQuizEdit}
            onPreviewQuiz={openQuizPreview}
            onViewReport={openQuizReport}
          />
        );

      case 'quiz-create':
        return (
          <QuizForm
            onClose={goToQuizList}
            onSuccess={() => {
              setQuizListRefreshKey((prev) => prev + 1);
              goToQuizList();
            }}
          />
        );

        case 'test-create':
  return (
    <CreateTest
      isOpen={true}
      onClose={() => handleSectionChange('tests')}
      onSuccess={() => {
        setTestListRefreshKey((prev) => prev + 1);
        handleSectionChange('tests');
      }}
    />
  );
        case 'quiz-attempt-review':
  return selectedReviewAttemptId ? (
    <AdminQuizReview
      attemptId={selectedReviewAttemptId}
      onBack={() => setActiveSection('quiz-report' as AdminSection)}
    />
  ) : null;

      case 'dashboard':
        return (
          <DashboardContent
            onOpenQuestionBank={() => handleSectionChange('question-bank')}
            onCreateTest={() => handleSectionChange('test-create')}
          />
        );

      case 'question-bank':
        return (
          <>
            <QuestionBankTabs active="question-bank" onChange={handleSectionChange} />
            <QuestionBankPage onEditQuestionBank={openQuestionBankDetail} />
          </>
        );

      case 'question-library':
        return (
          <>
            <QuestionBankTabs active="question-library" onChange={handleSectionChange} />
            <QuestionLibraryPage />
          </>
        );

      case 'question-bank-detail':
        return selectedQuestionBankId ? (
          <QuestionBankDetailPage
            id={selectedQuestionBankId}
            onBackToQuestionBanks={goToQuestionBankList}
          />
        ) : (
          <QuestionBankPage onEditQuestionBank={openQuestionBankDetail} />
        );

      case 'jobs':
        return <AdminJobsPage />;

      case 'blogs':
        return <AdminBlogsPage />;

      case "tech-shop":
        return <AdminTechShopPage />;

      case 'sessions':
        return <AdminSessionsPage />;

      case 'notifications':
        return <AdminNotificationsPage />;

      case 'requests':
        return <AdminRequestsPage />;

      case 'practice':
        return (
          <div className="p-6 text-[var(--clr-text)] md:p-10">
            Practice content goes here.
          </div>
        );

      case 'tests':
  return (
    <TestsContent
  refreshKey={testListRefreshKey}
  onCreateTest={() => handleSectionChange('test-create')}
  onEditTest={openTestEdit}
  onPreviewTest={(id) => console.log('Preview test:', id)}
   onReportTest={openTestReport}
/>
  );

    case 'test-report':
  return selectedReportTestId ? (
    <TestReportPage
      testId={selectedReportTestId}
      onBack={() => handleSectionChange('tests')}
    />
  ) : (
    <TestsContent
      refreshKey={testListRefreshKey}
      onCreateTest={() => handleSectionChange('test-create')}
      onEditTest={openTestEdit}
      onPreviewTest={(id) => console.log('Preview test:', id)}
      onReportTest={openTestReport}
    />
  );
  case 'test-edit':
  return selectedTestId ? (
    <TestEdit
      testId={selectedTestId}
      onClose={() => {
        setTestListRefreshKey((prev) => prev + 1);
        handleSectionChange('tests');
      }}
    />
  ) : (
    <TestsContent
      refreshKey={testListRefreshKey}
      onEditTest={openTestEdit}
      onPreviewTest={(id) => console.log('Preview test:', id)}
    />
  );

      case 'events':
        return (
          <AdminEventsPage
            subPage={eventsSubPage}
            onSelectSubPage={setEventsSubPage}
          />
        );

        /*case 'coding-problems':
          return <CodingProblemsPage />;*/

        case 'coding-problems':
           return (
             <CodingProblemsPage
               onEditProblem={openCodingProblemEdit}
               onPreviewProblem={openCodingProblemPreview}
             />
           );

        case 'coding-problem-edit':
            return selectedProblemId ? (
              <CodingProblemEditorPage
                problemId={selectedProblemId}
              />
            ) : (
              <CodingProblemsPage
                onEditProblem={openCodingProblemEdit}
                onPreviewProblem={openCodingProblemPreview}
              />
            );

        case 'coding-problem-preview':
            return previewProblemId ? (
              <CodingProblemPreviewPage
                problemId={previewProblemId}
              />
            ) : (
              <div className="p-8">
                No problem selected.
              </div>
            );

      case 'rewards':
        return <EmpleRewardsPage />;

      case 'team':
        return <AdminTeamPage />;

      default:
        return (
          <DashboardContent
            onOpenQuestionBank={() => handleSectionChange('question-bank')}
            onCreateTest={() => handleSectionChange('test-create')}
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--clr-bg)] text-[var(--clr-text)]">
        Loading...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--clr-bg)]">
      <div className="hidden md:block">
        <Sidebar
          activeSection={sidebarSection}
          onSectionChange={handleSectionChange}
        />
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-[299] bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-[300] transform transition-transform duration-300 ease-out md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar
          activeSection={sidebarSection}
          onSectionChange={handleSectionChange}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col bg-[var(--clr-bg)]">
        <Topbar onMobileMenuOpen={() => setMobileOpen(true)} />

        <main
          id="main-content"
          className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto"
        >
          {renderContent()}
        </main>
      </div>
    </div>
  );
}